<?php
declare(strict_types=1);
// Вариант «Возвышение»: прокрутка поднимает сквозь облака. Небо и облака рисует /assets/v3.js.
require __DIR__.'/variants.php';
?>
<!doctype html>
<html lang="<?= $e($langs[$lang][1]) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#1358ba">
<title><?= $t('site') ?></title>
<link rel="icon" type="image/png" href="/assets/images/yuksalish-logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Commissioner:wght@200;300;400;500;600&display=swap">
<link rel="stylesheet" href="<?= $e(asset('/assets/v3.css')) ?>">
<script src="<?= $e(asset('/assets/vendor/lenis.min.js')) ?>" defer></script>
<script src="<?= $e(asset('/assets/v3.js')) ?>" defer></script>
</head>
<body class="high">
<a class="skip" href="#main"><?= $t('skip') ?></a>
<div class="sky" aria-hidden="true"><canvas class="stars"></canvas><i class="sun"></i></div>
<canvas class="clouds" aria-hidden="true"></canvas>
<canvas class="birds" aria-hidden="true"></canvas>
<div class="rise" aria-hidden="true"><i></i></div>
<header class="top">
  <a class="logo" href="/v3/<?= $lang ?>"><img src="/assets/images/yuksalish-logo.png" width="152" height="46" alt="Yuksalish"></a>
  <nav class="links" aria-label="<?= $t('navigation') ?>"><?php foreach ($nav as $k): ?><a href="<?= $u($k) ?>"><?= $t($k) ?></a><?php endforeach ?></nav>
  <nav class="langs" aria-label="<?= $t('language') ?>"><?php foreach ($langs as $c=>$v): ?><a href="/v3/<?= $c ?>" lang="<?= $e($v[1]) ?>" title="<?= $e($v[0]) ?>"<?= $c === $lang ? ' aria-current="true"' : '' ?>><?= ['uz'=>'Oʻz','uzc'=>'Ўз','ru'=>'Ру','en'=>'En'][$c] ?></a><?php endforeach ?></nav>
  <details class="burger"><summary><?= $t('menu') ?></summary><nav aria-label="<?= $t('menu') ?>"><?php foreach ([...$nav,'join'] as $k): ?><a href="<?= $u($k) ?>"><?= $t($k) ?></a><?php endforeach ?></nav></details>
</header>
<main id="main">
<section class="hero" data-sky="dawn">
  <div class="intro"><p><?= $t('hero_text') ?></p><div class="acts"><a class="btn" data-pull href="<?= $u('join') ?>"><?= $t('join') ?></a><a class="line" href="<?= $u('projects') ?>"><?= $t('our_projects') ?></a></div></div>
  <h1><span><?= $t('hero_line1') ?></span> <span><?= preg_replace('/ (\p{L}) /u', " $1\u{00A0}", $t('hero_line2')) ?></span></h1>
</section>

<section class="about" data-sky="mist">
  <p class="say" data-t="<?= $t('mission_text') ?>"><?= $t('mission_text') ?></p>
  <dl><div><dd>2019</dd><dt><?= $t('founded') ?></dt></div><div><dd>14</dd><dt><?= $t('regional_offices') ?></dt></div><div><dd>25</dd><dt><?= $t('projects_stat') ?></dt></div></dl>
</section>

<section class="ways" data-sky="day" aria-labelledby="ways">
  <h2 id="ways"><?= $t('work_title') ?></h2>
  <?php foreach (['dialogue'=>'councils','civic'=>'activity','research'=>'news'] as $k=>$to): ?>
  <a class="way" href="<?= $u($to) ?>"><h3><?= $t($k) ?></h3><p><?= $t($k.'_text') ?></p></a>
  <?php endforeach ?>
</section>

<section class="work" data-sky="warm" aria-labelledby="work">
  <div class="head"><h2 id="work"><?= $t('featured') ?></h2><a class="line" href="<?= $u('projects') ?>"><?= $t('all_projects') ?></a></div>
  <?php foreach ([$first, ...$projects] as $p): ?>
  <a class="job" href="<?= $u('project_detail/'.$p['id']) ?>"><figure><img src="<?= $e($p['image']) ?>" width="1280" height="853" alt="" loading="lazy" draggable="false"></figure><div><h3 lang="<?= $l($p) ?>"><?= $name($p) ?></h3><p><?= $cat($p) ?>, <?= $date($p) ?></p><?php foreach (['project_period','project_audience'] as $k): if (!empty($p[$k])): ?><p class="fact"><span><?= $t($k) ?></span><span lang="<?= $l($p) ?>"><?= $e($p[$k]) ?></span></p><?php endif; endforeach ?></div></a>
  <?php endforeach ?>
</section>

<section class="land" data-sky="azure" aria-labelledby="land">
  <h2 id="land"><?= $t('region_title') ?></h2><p><?= $t('region_text') ?></p>
  <ul><?php foreach ($regions as $key=>$r): ?><li><a draggable="false" href="<?= $u('region/'.$key) ?>"><?= $e($r['names'][$li]) ?></a></li><?php endforeach ?></ul>
</section>

<section class="press" data-sky="mist" aria-labelledby="press">
  <div class="head"><h2 id="press"><?= $t('latest') ?></h2><a class="line" href="<?= $u('news') ?>"><?= $t('all_news') ?></a></div>
  <ul><?php foreach ([$lead, ...$news] as $n): ?><li><a href="<?= $u('news_detail/'.$n['id']) ?>"><h3 lang="<?= $l($n) ?>"><?= $name($n) ?></h3><p><?= $cat($n) ?>, <?= $date($n) ?></p></a></li><?php endforeach ?></ul>
</section>

<section class="allies" data-sky="mist" aria-labelledby="allies">
  <h2 id="allies"><?= $t('partners_title') ?></h2>
  <ul><?php foreach ($repo->all('partners') as $p): ?><li><a href="<?= $e($p['url']) ?>" target="_blank" rel="noopener"><img src="<?= $e($p['image']) ?>" alt="<?= $e($p['name']) ?>" width="160" height="80" loading="lazy"></a></li><?php endforeach ?></ul>
</section>

<section class="join" data-sky="space" aria-labelledby="join">
  <h2 id="join"><?= $t('join_title') ?></h2><p><?= $t('join_text') ?></p><a class="btn" data-pull href="<?= $u('join') ?>"><?= $t('join') ?></a>
</section>
</main>
<footer>
  <div><img src="/assets/images/yuksalish-logo.png" width="180" height="55" alt="Yuksalish"><p><?= $t('hero_label') ?></p></div>
  <nav aria-label="<?= $t('footer_navigation') ?>"><?php foreach ([...$nav,'join','library'] as $k): ?><a href="<?= $u($k) ?>"><?= $t($k) ?></a><?php endforeach ?></nav>
  <address><a class="mail" href="mailto:info@yumh.uz">info@yumh.uz</a><a href="tel:+998952303323">+998 95 230 33 23</a><span><?= $t('address') ?></span><span><a href="https://t.me/uzbyuksalish">Telegram</a> <a href="https://facebook.com/uzbyuksalish">Facebook</a></span></address>
</footer>
</body>
</html>
