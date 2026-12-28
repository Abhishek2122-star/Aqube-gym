# Aqube-gym

Website and admin panel for AQube Fitness, Hadapsar, Pune.

## Run it

Needs Node.js 22.13 or newer.

```
npm install
npm start
```

- Website: http://localhost:3000
- Admin panel: http://localhost:3000/admin

The first start prints the admin password in the terminal. Forgot it? Run `npm run reset-password`.

## What the admin can manage

Enquiries, trainers, franchises, plans, classes, reels, questions, photos, contact details and social links.

Everything is stored in the `data` folder. Back this folder up. It holds customers' phone numbers, so it is never uploaded to GitHub.

## WhatsApp (free, no API)

When someone sends the form on the website:

1. The enquiry is saved in the admin panel.
2. WhatsApp opens on their phone or computer with a ready message to the gym's number. They press send.
3. The free WhatsApp Business app replies automatically, if its greeting message is on.

To turn on the reply, open WhatsApp Business on the gym's phone and go to Settings > Business tools > Greeting message. The admin panel has a suggested text under Account.

The gym's number is set in the admin panel under Gym details.

## Demo admin

On GitHub Pages, `/admin` opens a demo without a password. Changes stay in the visitor's own browser.

## Hosting

The admin panel needs a host that runs Node.js and keeps files on a permanent disk, such as a VPS or a paid Render or Railway service with a disk. Static hosting (Netlify Drop, GitHub Pages) shows the website only, without the admin panel or saved enquiries.

- Build command: `npm install && npm run build`
- Start command: `npm run serve`
- Set `DATA_DIR` to a folder on the permanent disk, and `TRUST_PROXY=1`
- Use HTTPS

## Development

Run `npm run serve` in one terminal and `npm run dev` in another.
