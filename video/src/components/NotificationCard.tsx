import React from 'react';
import {hexA, theme} from '../theme';

export type NotificationData = {
  sender: string;
  subject: string;
  time: string;
  tint: string;
  mark: string;
};

type Props = NotificationData & {
  width?: number;
};

/**
 * A believable OS notification. No cartoon shapes: real spacing, a hairline
 * border, a monogram badge and a timestamp that sits where you expect it.
 */
export const NotificationCard: React.FC<Props> = ({
  sender,
  subject,
  time,
  tint,
  mark,
  width = 640,
}) => {
  return (
    <div
      style={{
        width,
        display: 'flex',
        gap: 20,
        alignItems: 'flex-start',
        padding: '26px 28px',
        borderRadius: theme.radius.lg,
        border: `1px solid ${theme.color.line}`,
        background: `linear-gradient(180deg, #1C2130 0%, #12151F 100%)`,
        boxShadow: `${theme.shadow.card}, inset 0 1px 0 rgba(255,255,255,0.05)`,
        fontFamily: theme.font,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          flexShrink: 0,
          borderRadius: 16,
          background: `linear-gradient(160deg, ${hexA(tint, 0.32)}, ${hexA(
            tint,
            0.12,
          )})`,
          border: `1px solid ${hexA(tint, 0.34)}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: tint,
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: -0.4,
        }}
      >
        {mark}
      </div>

      <div style={{flex: 1, minWidth: 0}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 16,
            marginBottom: 8,
          }}
        >
          <span
            style={{
              fontSize: 25,
              fontWeight: 600,
              color: theme.color.text,
              letterSpacing: -0.2,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {sender}
          </span>
          <span
            style={{
              fontSize: 20,
              color: theme.color.textFaint,
              flexShrink: 0,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {time}
          </span>
        </div>
        <div
          style={{
            fontSize: 24,
            lineHeight: 1.3,
            color: theme.color.textMuted,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {subject}
        </div>
      </div>
    </div>
  );
};
