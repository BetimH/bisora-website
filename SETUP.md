# BISORA — setup (about 15 minutes, all free tiers)

## 1. Add your project screenshots
Save real screenshots (about 1200x900, JPG) as `images/elite-preview.jpg`, `images/carr-preview.jpg`, `images/portfolio-preview.jpg`.
Until then the cards show a blue gradient and still link to your sites.

## 2. Database + admin login (Supabase, free)
1. supabase.com > New project.
2. SQL Editor > paste all of `supabase-schema.sql` > Run.
3. Authentication > Users > Add user: email `bisorastudio@gmail.com`, a strong password, tick "Auto confirm".
4. Authentication > Sign In / Providers > turn OFF "Allow new users to sign up".
5. Project Settings > API: copy the Project URL and the **anon public** key into `js/config.js`. Never use the service_role key anywhere in this site.

## 3. Email notifications (Web3Forms, free)
web3forms.com > enter bisorastudio@gmail.com > copy the access key into `WEB3FORMS_KEY` in `js/config.js`.
Note: the free plan does not send an automatic reply to the client; they see the on-screen confirmation.

## 4. Before going live
- Replace `YOUR-DOMAIN` in the `og:image` tag of `index.html` with your real address.
- Admin dashboard: `yoursite/admin.html` (sign in with the user from step 2).
- Deploy: this is a static site. Push the folder to GitHub Pages, Netlify or Cloudflare Pages.
- Supabase free projects pause after about a week without activity; open the dashboard now and then.

## Payments
Orders are saved as requests of type "order" (a service chosen from the Services list). Online payment is not included: it needs a provider account (Stripe, PayPal or Paddle) and server-side code. Tell me which and I will add it.
