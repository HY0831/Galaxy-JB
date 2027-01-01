# Galaxy website

A product showcase. Visitors look at products and ask about them on WhatsApp. There are no orders or payments on the site.

## Using it

- **Website:** `index.html`
- **Admin page:** `admin.html`. Sign in to add products and photos, choose a festival design, set festival dates, change the WhatsApp number or upload music.
- **Try it safely:** add `?demo` to either page. Changes stay in your own browser. `index.html?theme=cny` previews one design on the real site.

## Festival designs

Everyday, Ponggal, Thaipusam, Chinese New Year, Hari Raya Aidilfitri, Hari Raya Haji, Wesak, Merdeka and Malaysia Day, Mid-Autumn, Deepavali and Christmas.

On Automatic, the design follows the date in Malaysia. When two festivals overlap, the closer one shows. All dates are filled in for 2027 and 2028. Moon-based dates after that need adding on the admin page; a festival with no date is skipped. Colours, greetings and dates live in `js/themes.js`, drawings in `js/art.js`.

## Music

Music starts by itself when the page opens, unless the owner turns that off on the admin page. Most browsers refuse sound until the visitor first taps, clicks or presses a key, so it then starts at that moment. On the admin page, Music lets the owner upload an MP3 or M4A for each festival, or one for all designs. A festival without one plays the built-in tune. Each recording can have a start and end time, and can loop or play once.

The built-in tunes are played by the browser and were written for this site, apart from "Jingle Bells" (1857, public domain). Upload a recording only with a licence that covers public use on a website.

## Setup

Plain HTML, CSS and JavaScript with no build step, published by GitHub Pages from `main`. Run it locally with `python3 -m http.server`.

Products and photos are stored in Supabase:

1. Run `supabase/schema.sql` once.
2. Put the project URL and publishable key in `js/config.js`. Never use a secret key there.
3. Create the owner's login under Authentication, Users, then give it access:
   `insert into public.site_admins (user_id) select id from auth.users where email = 'owner@example.com';`
4. For password reset emails, add the admin page's address under Authentication, URL Configuration.
