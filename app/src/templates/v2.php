<?php
declare(strict_types=1);
// Вариант «Адрас»: нити сходятся в узор.
require __DIR__.'/variants.php';
?>
<!doctype html>
<html lang="<?= $e($langs[$lang][1]) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#ffffff">
<title><?= $t('site') ?></title>
<link rel="icon" type="image/png" href="/assets/images/yuksalish-logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600&family=Fira+Sans+Extra+Condensed:wght@800;900&display=swap">
<link rel="stylesheet" href="<?= $e(asset('/assets/v2.css')) ?>">
<script src="<?= $e(asset('/assets/v2.js')) ?>" defer></script>
</head>
<body>
<a class="skip" href="#main"><?= $t('skip') ?></a>
<header class="top">
  <a class="logo" href="/v2/<?= $lang ?>"><img src="/assets/images/yuksalish-logo.png" width="152" height="46" alt="Yuksalish"></a>
  <nav class="links" aria-label="<?= $t('navigation') ?>"><?php foreach ($nav as $k): ?><a href="<?= $u($k) ?>"><?= $t($k) ?></a><?php endforeach ?></nav>
  <nav class="langs" aria-label="<?= $t('language') ?>"><?php foreach ($langs as $c=>$v): ?><a href="/v2/<?= $c ?>" lang="<?= $e($v[1]) ?>" title="<?= $e($v[0]) ?>"<?= $c === $lang ? ' aria-current="true"' : '' ?>><?= ['uz'=>'Oʻz','uzc'=>'Ўз','ru'=>'Ру','en'=>'En'][$c] ?></a><?php endforeach ?></nav>
  <a class="btn" href="<?= $u('join') ?>"><?= $t('join') ?></a>
  <details class="burger"><summary><?= $t('menu') ?></summary><nav aria-label="<?= $t('menu') ?>"><?php foreach ([...$nav,'join'] as $k): ?><a href="<?= $u($k) ?>"><?= $t($k) ?></a><?php endforeach ?></nav></details>
</header>
<main id="main">
<section class="hero">
  <div class="hero-text">
    <h1><span><?= $t('hero_line1') ?></span> <span><?= preg_replace('/ (\p{L}) /u', " $1\u{00A0}", $t('hero_line2')) ?></span></h1>
    <p><?= $t('hero_text') ?></p>
    <div class="acts"><a class="btn big" href="<?= $u('projects') ?>"><?= $t('our_projects') ?></a><a class="under" href="<?= $u('about') ?>"><?= $t('about') ?></a></div>
  </div>
  <div class="cloth"><canvas aria-hidden="true"></canvas></div>
</section>

<section class="band about">
  <p class="say"><?= $t('mission_text') ?></p>
  <dl>
    <div><dt><?= $t('founded') ?></dt><dd>2019</dd></div>
    <div><dt><?= $t('projects_stat') ?></dt><dd>25</dd></div>
  </dl>
</section>

<section class="ways" aria-labelledby="ways">
  <h2 id="ways" class="band"><?= $t('work_title') ?></h2>
  <?php foreach (['dialogue'=>'councils','civic'=>'activity','research'=>'news'] as $k=>$to): ?>
  <a class="way" href="<?= $u($to) ?>"><i class="ikat" aria-hidden="true"></i><h3><?= $t($k) ?></h3><p><?= $t($k.'_text') ?></p></a>
  <?php endforeach ?>
</section>

<section class="work" aria-labelledby="work">
  <div class="band head"><h2 id="work"><?= $t('featured') ?></h2><a class="under" href="<?= $u('projects') ?>"><?= $t('all_projects') ?></a></div>
  <a class="lead" href="<?= $u('project_detail/'.$first['id']) ?>">
    <figure><img src="<?= $e($first['image']) ?>" width="1400" height="848" alt=""></figure>
    <i class="ikat" aria-hidden="true"></i>
    <div><h3 lang="<?= $l($first) ?>"><?= $name($first) ?></h3><p><?= $cat($first) ?>, <?= $date($first) ?></p></div>
  </a>
  <div class="pair band"><?php foreach ($projects as $p): ?>
    <a href="<?= $u('project_detail/'.$p['id']) ?>"><figure><img src="<?= $e($p['image']) ?>" width="1280" height="853" alt="" loading="lazy"></figure><h3 lang="<?= $l($p) ?>"><?= $name($p) ?></h3><p><?= $cat($p) ?>, <?= $date($p) ?></p></a>
  <?php endforeach ?></div>
</section>

<section class="land" aria-labelledby="land">
  <div class="band head"><h2 id="land"><?= $t('region_title') ?></h2><p><?= $t('region_text') ?></p></div>
  <ul class="loom"><?php $i = 0; foreach ($regions as $key=>$r): ?>
    <li<?= $i === 0 ? ' class="on"' : '' ?>><a href="<?= $u('region/'.$key) ?>"><i class="ikat k<?= $i++ % 4 ?>" aria-hidden="true"></i><span class="plate"><b><?= $e($r['names'][$li]) ?></b><span class="more" aria-hidden="true"><strong><?= $e($r['names'][$li]) ?></strong><em><?= $e(strtolower($r['email'])) ?></em></span></span></a></li>
  <?php endforeach ?></ul>
</section>

<section class="band press" aria-labelledby="press">
  <div class="head"><h2 id="press"><?= $t('latest') ?></h2><a class="under" href="<?= $u('news') ?>"><?= $t('all_news') ?></a></div>
  <div class="cols">
    <a class="top-story" href="<?= $u('news_detail/'.$lead['id']) ?>" lang="<?= $l($lead) ?>"><h3><?= $name($lead) ?></h3><p class="ex"><?= $e($lead['excerpt']) ?></p><p class="meta"><?= $cat($lead) ?>, <?= $date($lead) ?></p></a>
    <ul><?php foreach ($news as $n): ?><li><a href="<?= $u('news_detail/'.$n['id']) ?>"><h3 lang="<?= $l($n) ?>"><?= $name($n) ?></h3><p class="meta"><?= $cat($n) ?>, <?= $date($n) ?></p></a></li><?php endforeach ?></ul>
  </div>
</section>

<section class="band allies" aria-labelledby="allies">
  <h2 id="allies"><?= $t('partners_title') ?></h2>
  <ul><?php foreach ($repo->all('partners') as $p): ?><li><a href="<?= $e($p['url']) ?>" target="_blank" rel="noopener"><img src="<?= $e($p['image']) ?>" alt="<?= $e($p['name']) ?>" width="160" height="80" loading="lazy"></a></li><?php endforeach ?><li class="you"><a href="<?= $u('contacts') ?>"><?= $t('contacts') ?></a></li></ul>
</section>

<section class="join"><div class="band"><h2><?= $t('join_title') ?></h2><div><p><?= $t('join_text') ?></p><a class="btn big" href="<?= $u('join') ?>"><?= $t('join') ?></a></div></div></section>
</main>
<footer>
  <div class="band">
    <div><img src="/assets/images/yuksalish-logo.png" width="190" height="58" alt="Yuksalish"><p><?= $t('hero_label') ?></p></div>
    <nav aria-label="<?= $t('footer_navigation') ?>"><?php foreach ([...$nav,'join','library'] as $k): ?><a href="<?= $u($k) ?>"><?= $t($k) ?></a><?php endforeach ?></nav>
    <address><a class="mail" href="mailto:info@yumh.uz">info@yumh.uz</a><a href="tel:+998952303323">+998 95 230 33 23</a><span><?= $t('address') ?></span><span><a href="https://t.me/uzbyuksalish">Telegram</a> <a href="https://facebook.com/uzbyuksalish">Facebook</a></span></address>
  </div>
  <i class="ikat hem" aria-hidden="true"></i>
</footer>
</body>
</html>
