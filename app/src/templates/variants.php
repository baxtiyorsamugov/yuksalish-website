<?php
declare(strict_types=1);
// Общие данные вариантов главной /v2 и /v3. Внутренние ссылки ведут на текущие страницы.
[$tr, $langs, $repo] = [$translations, $languages, $repository];
$li = array_search($lang, array_keys($langs), true);
$e = fn(mixed $v): string => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$t = fn(string $k): string => $e($tr[$k][$li] ?? $k);
$u = fn(string $p=''): string => $e('/'.$lang.($p === '' ? '' : '/'.$p));
$cat = fn(array $i): string => $t(['47'=>'education','46'=>'environment','45'=>'inclusion','938'=>'analysis','934'=>'analysis','936'=>'announcements'][$i['id']] ?? 'news');
$date = fn(array $i): string => '<time datetime="'.$e($i['date']).'">'.date('d.m.Y', strtotime($i['date'])).'</time>';
$loc = fn(array $i): array => $repo->localized($i, $lang);
$name = fn(array $i): string => $e($i['display_title'] ?? $i['title']);
$l = fn(array $i): string => $e($langs[$i['content_language']][1]);
$projects = array_map($loc, $repo->all('projects'));
$news = array_map($loc, $repo->all('news'));
$lead = array_shift($news);
$first = array_shift($projects);
$nav = ['about','activity','projects','news','regions','contacts'];
