<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#fffaf2">
  <meta name="description" content="Discover Matcha Cuisine memberships and their perks.">
  <title>Memberships | Matcha Cuisine</title>

  <link rel="stylesheet" href="../css/components.css">
  <link rel="stylesheet" href="../css/style.css">

  <style>
    .membership-intro {
      padding: 32px 0 42px;
      text-align: center;
    }

    .membership-intro h1 {
      margin: 12px 0;
    }

    .membership-intro p:last-child {
      margin-inline: auto;
    }

    .membership-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
      gap: 22px;
      margin-bottom: 44px;
    }

    .membership-card {
      padding: 30px 24px;
      border: 1px solid var(--border);
      border-radius: 26px;
      background: white;
      text-align: center;
    }

    .membership-card:nth-child(2) {
      background: #f2f5e9;
    }

    .membership-card:nth-child(3) {
      background: #fdf0f0;
    }

    .membership-flower {
      color: #b9848c;
      font-size: 2rem;
    }

    .membership-card h2 {
      margin: 12px 0;
      font-size: 1.55rem;
    }

    .membership-discount {
      display: inline-block;
      margin: 6px 0 14px;
      padding: 7px 16px;
      border-radius: 999px;
      background: var(--white);
      color: var(--matcha-dark);
      font-weight: 700;
    }

    .membership-card p {
      margin-inline: auto;
    }

    .membership-note {
      margin: 0 0 48px;
      padding: 24px;
      border: 1px dashed var(--pink);
      border-radius: 22px;
      background: #fffdf9;
      text-align: center;
    }

    .membership-note p {
      margin: 8px auto;
    }
  </style>
</head>
<body>
  <div data-site-navigation data-current-page="Memberships"></div>

  <main class="page-container">
    <section class="membership-intro">
      <p class="eyebrow">A little extra love</p>
      <h1>Our Memberships 🌷</h1>
      <p>
        Find your place in our little matcha family
        and discover the perks that come with your tier.
      </p>
    </section>

    <section class="membership-grid" aria-label="Membership tiers">
      <article class="membership-card">
        <div class="membership-flower">✿</div>
        <h2>Emerald Elite</h2>
        <p>
          A special place in the Matcha Cuisine family
          with exclusive membership perks.
        </p>
        <span class="membership-discount">No discount</span>
      </article>

      <article class="membership-card">
        <div class="membership-flower">❀</div>
        <h2>Treasured Jade</h2>
        <p>
          Enjoy a little saving on eligible
          nonseasonal orders.
        </p>
        <span class="membership-discount">5% off</span>
      </article>

      <article class="membership-card">
        <div class="membership-flower">❋</div>
        <h2>Jade Diva</h2>
        <p>
          Enjoy an extra-special saving on eligible
          nonseasonal orders.
        </p>
        <span class="membership-discount">10% off</span>
      </article>
    </section>

    <section class="membership-note">
      <p class="eyebrow">A little reminder</p>
      <h2>Just for you ♡</h2>
      <p>
        Membership discounts apply to eligible nonseasonal orders only.
        Discounts cannot be combined.
      </p>
    </section>
  </main>

  <div data-site-footer></div>

  <script src="../js/navigation.js"></script>
  <script src="../js/components.js"></script>
</body>
</html>

