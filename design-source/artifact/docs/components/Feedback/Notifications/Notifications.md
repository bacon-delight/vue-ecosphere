# Notifications (Feedback)

Notifications popover under the bell.

This is an HTML + CSS component: write the markup below with these class names (in JSX use `className`). Styles come from `styles.css`; no JavaScript is required for the static look. Source: the Ecosphere screen exports.

**Classes used:** `arr`, `is-open`, `link`, `notif`, `notif__body`, `notif__foot`, `notif__head`, `notif__sec`, `notif__t`, `nrow`, `nrow__b`, `nrow__d`, `nrow__h`, `nrow__ico`, `nrow__ico--err`, `nrow__ico--fup`, `nrow__ico--reply`, `nrow__ico--sys`, `nrow__t`, `nrow__unread`

## Examples
### Notifications

```html
<div class="notif is-open" id="notif" role="dialog" aria-label="Notifications">
        <div class="notif__head">
          <h2 class="notif__t">Notifications</h2>
          <button class="link" type="button" id="markAll">Mark all as read</button>
        </div>
        <div class="notif__body" id="notifBody"><p class="notif__sec">Replies</p>
        <button class="nrow" type="button">
          <span class="nrow__ico nrow__ico--reply" aria-hidden="true"><i class="ri-reply-line" aria-hidden="true"></i></span>
          <span class="nrow__b">
            <span class="nrow__t">Grace Kim</span>
            <span class="nrow__h">Replied to your request</span>
            <span class="nrow__d">Aug 8</span>
          </span>
          <span class="nrow__unread" aria-label="Unread"></span>
        </button>
        <button class="nrow" type="button">
          <span class="nrow__ico nrow__ico--reply" aria-hidden="true"><i class="ri-reply-line" aria-hidden="true"></i></span>
          <span class="nrow__b">
            <span class="nrow__t">Daniel Okafor</span>
            <span class="nrow__h">Replied to your request</span>
            <span class="nrow__d">Aug 7</span>
          </span>
          <span class="nrow__unread" aria-label="Unread"></span>
        </button><p class="notif__sec">Reminders</p>
        <button class="nrow" type="button">
          <span class="nrow__ico nrow__ico--fup" aria-hidden="true"><i class="ri-time-line" aria-hidden="true"></i></span>
          <span class="nrow__b">
            <span class="nrow__t">Adam Woods</span>
            <span class="nrow__h">Idle for 8 days — needs an owner</span>
            <span class="nrow__d">Aug 8</span>
          </span>
          <span class="nrow__unread" aria-label="Unread"></span>
        </button>
        <button class="nrow" type="button">
          <span class="nrow__ico nrow__ico--fup" aria-hidden="true"><i class="ri-time-line" aria-hidden="true"></i></span>
          <span class="nrow__b">
            <span class="nrow__t">Elena Petrova</span>
            <span class="nrow__h">Idle for 9 days — no owner assigned</span>
            <span class="nrow__d">Aug 7</span>
          </span>
          
        </button><p class="notif__sec">Errors</p>
        <button class="nrow" type="button">
          <span class="nrow__ico nrow__ico--err" aria-hidden="true"><i class="ri-error-warning-line" aria-hidden="true"></i></span>
          <span class="nrow__b">
            <span class="nrow__t">Message could not be delivered</span>
            <span class="nrow__h">h.cole@example.com bounced. Try another address.</span>
            <span class="nrow__d">Aug 5</span>
          </span>
          <span class="nrow__unread" aria-label="Unread"></span>
        </button><p class="notif__sec">System</p>
        <button class="nrow" type="button">
          <span class="nrow__ico nrow__ico--sys" aria-hidden="true"><i class="ri-settings-3-line" aria-hidden="true"></i></span>
          <span class="nrow__b">
            <span class="nrow__t">Sync complete</span>
            <span class="nrow__h">118 new messages synced from sync@example.com</span>
            <span class="nrow__d">Aug 8</span>
          </span>
          
        </button>
        <button class="nrow" type="button">
          <span class="nrow__ico nrow__ico--sys" aria-hidden="true"><i class="ri-settings-3-line" aria-hidden="true"></i></span>
          <span class="nrow__b">
            <span class="nrow__t">Chrome extension updated</span>
            <span class="nrow__h">Saving records from the directory is faster now.</span>
            <span class="nrow__d">Aug 2</span>
          </span>
          
        </button></div>
        <div class="notif__foot"><button class="link" type="button">View all notifications
          <i class="arr ri-arrow-right-line" aria-hidden="true"></i></button></div>
      </div>
```
