#!/usr/bin/env python3
"""Generate a LinkedIn post with Claude and publish it to your profile.

Designed to be run once a day from GitHub Actions (see
.github/workflows/daily-post.yml). It:

  1. Picks the day's topic from topics.txt (rotates so you don't repeat).
  2. Asks Claude to write a LinkedIn post about it, steering away from
     anything posted in the last couple of weeks.
  3. Publishes the post to your LinkedIn profile via the official API.
  4. Appends what it posted to history.jsonl so future runs can avoid
     repeating themselves.

Required environment variables:
  ANTHROPIC_API_KEY        Your Anthropic API key.

LinkedIn auth — provide EITHER a long-lived access token:
  LINKEDIN_ACCESS_TOKEN    OAuth token with the w_member_social + openid
                           + profile scopes.

  ...OR a refresh-token trio (recommended for a daily job, because the
  script mints a fresh access token on every run so nothing expires):
  LINKEDIN_CLIENT_ID
  LINKEDIN_CLIENT_SECRET
  LINKEDIN_REFRESH_TOKEN

Optional:
  DRY_RUN=1                Generate the post and print it, but don't publish.
"""

from __future__ import annotations

import datetime as dt
import json
import os
import pathlib
import sys

import anthropic
import requests

HERE = pathlib.Path(__file__).resolve().parent
TOPICS_FILE = HERE / "topics.txt"
HISTORY_FILE = HERE / "history.jsonl"

MODEL = "claude-opus-4-8"

# How many recent posts to show Claude so it doesn't repeat itself.
RECENT_WINDOW = 14

SYSTEM_PROMPT = """\
You are an experienced LinkedIn ghostwriter writing in the first person on \
behalf of the account owner. Write posts that sound like a real person, not \
a press release.

Rules for every post:
- Open with a strong, specific hook in the first line. No "I'm excited to \
announce" or "In today's fast-paced world".
- Keep it to roughly 120-220 words. Short, scannable paragraphs (1-3 lines \
each), with line breaks between them.
- Share a concrete insight, lesson, or opinion. Be useful, not generic.
- End with one light question or call to reflection to invite comments.
- Use at most 3 relevant hashtags on the final line.
- No markdown, no headings, no bullet characters like * or #. Plain text \
only, since LinkedIn renders plain text.
- Do not use em dashes excessively and don't sound like an AI.

Return ONLY the post text, ready to publish. No preamble, no quotation marks \
around it, no commentary."""


def load_topics() -> list[str]:
    if not TOPICS_FILE.exists():
        sys.exit(f"No topics file found at {TOPICS_FILE}. Add one topic per line.")
    topics = [
        line.strip()
        for line in TOPICS_FILE.read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.lstrip().startswith("#")
    ]
    if not topics:
        sys.exit("topics.txt is empty. Add at least one topic, one per line.")
    return topics


def pick_topic(topics: list[str]) -> str:
    """Rotate through the topics deterministically by day.

    Using the day count means the rotation is stable and predictable, and it
    cycles through the whole list before repeating.
    """
    day_number = dt.date.today().toordinal()
    return topics[day_number % len(topics)]


def recent_posts() -> list[str]:
    if not HISTORY_FILE.exists():
        return []
    posts: list[str] = []
    for line in HISTORY_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            posts.append(json.loads(line)["text"])
        except (json.JSONDecodeError, KeyError):
            continue
    return posts[-RECENT_WINDOW:]


def generate_post(topic: str, avoid: list[str]) -> str:
    client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from the env

    user_prompt = f"Write today's LinkedIn post. Today's topic: {topic}"
    if avoid:
        recent = "\n\n---\n\n".join(avoid)
        user_prompt += (
            "\n\nHere are my recent posts. Do NOT repeat their angle, hook, "
            "or examples — take a fresh direction:\n\n" + recent
        )

    response = client.messages.create(
        model=MODEL,
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_prompt}],
    )

    text = "".join(
        block.text for block in response.content if block.type == "text"
    ).strip()
    if not text:
        sys.exit("Claude returned an empty post.")
    return text


def linkedin_access_token() -> str:
    """Return a usable LinkedIn access token.

    Prefers the refresh-token flow (mints a fresh token every run) and falls
    back to a static LINKEDIN_ACCESS_TOKEN.
    """
    refresh_token = os.environ.get("LINKEDIN_REFRESH_TOKEN")
    client_id = os.environ.get("LINKEDIN_CLIENT_ID")
    client_secret = os.environ.get("LINKEDIN_CLIENT_SECRET")

    if refresh_token and client_id and client_secret:
        resp = requests.post(
            "https://www.linkedin.com/oauth/v2/accessToken",
            data={
                "grant_type": "refresh_token",
                "refresh_token": refresh_token,
                "client_id": client_id,
                "client_secret": client_secret,
            },
            timeout=30,
        )
        resp.raise_for_status()
        return resp.json()["access_token"]

    token = os.environ.get("LINKEDIN_ACCESS_TOKEN")
    if not token:
        sys.exit(
            "No LinkedIn credentials found. Set LINKEDIN_ACCESS_TOKEN, or the "
            "LINKEDIN_CLIENT_ID / LINKEDIN_CLIENT_SECRET / LINKEDIN_REFRESH_TOKEN trio."
        )
    return token


def linkedin_person_urn(token: str) -> str:
    """Resolve the author URN from the OpenID userinfo endpoint."""
    resp = requests.get(
        "https://api.linkedin.com/v2/userinfo",
        headers={"Authorization": f"Bearer {token}"},
        timeout=30,
    )
    resp.raise_for_status()
    sub = resp.json()["sub"]
    return f"urn:li:person:{sub}"


def publish(token: str, author_urn: str, text: str) -> str:
    body = {
        "author": author_urn,
        "lifecycleState": "PUBLISHED",
        "specificContent": {
            "com.linkedin.ugc.ShareContent": {
                "shareCommentary": {"text": text},
                "shareMediaCategory": "NONE",
            }
        },
        "visibility": {"com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"},
    }
    resp = requests.post(
        "https://api.linkedin.com/v2/ugcPosts",
        headers={
            "Authorization": f"Bearer {token}",
            "X-Restli-Protocol-Version": "2.0.0",
            "Content-Type": "application/json",
        },
        json=body,
        timeout=30,
    )
    if resp.status_code >= 400:
        sys.exit(f"LinkedIn rejected the post ({resp.status_code}): {resp.text}")
    # The post ID comes back in this header (and the body's "id" field).
    return resp.headers.get("x-restli-id", resp.json().get("id", "unknown"))


def record(topic: str, text: str, post_id: str) -> None:
    entry = {
        "date": dt.date.today().isoformat(),
        "topic": topic,
        "post_id": post_id,
        "text": text,
    }
    with HISTORY_FILE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def main() -> None:
    topics = load_topics()
    topic = pick_topic(topics)
    print(f"Today's topic: {topic}")

    post = generate_post(topic, recent_posts())
    print("\n--- Generated post ---\n")
    print(post)
    print("\n----------------------\n")

    if os.environ.get("DRY_RUN") == "1":
        print("DRY_RUN=1 set — not publishing.")
        return

    token = linkedin_access_token()
    author = linkedin_person_urn(token)
    post_id = publish(token, author, post)
    print(f"Published to LinkedIn. Post ID: {post_id}")

    record(topic, post, post_id)
    print(f"Recorded to {HISTORY_FILE.name}.")


if __name__ == "__main__":
    main()
