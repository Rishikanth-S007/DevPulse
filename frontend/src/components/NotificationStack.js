import React from "react";

function NotificationStack({ notifications = [] }) {
  return (
    <div>
      {notifications.map((n, i) => (
        <div key={i} data-testid={`alert-${n.type}`}>
          {n.message}
        </div>
      ))}
    </div>
  );
}

export default NotificationStack;
