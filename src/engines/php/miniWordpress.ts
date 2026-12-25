/**
 * وردپرس خیلی کوچک برای درس‌ها: فقط هوک‌ها و شورت‌کد، با همان اسم‌ها و همان رفتار وردپرس واقعی.
 * همه‌ی کد در خط اول برنامه (جلوی ‎<?php) می‌رود تا شماره‌ی خط‌های کاربر عوض نشود.
 */
const SOURCE = `
function add_filter($hook, $callback, $priority = 10, $accepted_args = 1) {
  $GLOBALS['wp_filter'][$hook][$priority][] = [$callback, $accepted_args];
  return true;
}
function add_action($hook, $callback, $priority = 10, $accepted_args = 1) {
  return add_filter($hook, $callback, $priority, $accepted_args);
}
function apply_filters($hook, $value = '', ...$args) {
  $all = $GLOBALS['wp_filter'][$hook] ?? [];
  ksort($all);
  foreach ($all as $callbacks) foreach ($callbacks as [$callback, $count])
    $value = call_user_func_array($callback, array_slice([$value, ...$args], 0, $count));
  return $value;
}
function do_action($hook, ...$args) {
  $all = $GLOBALS['wp_filter'][$hook] ?? [];
  ksort($all);
  foreach ($all as $callbacks) foreach ($callbacks as [$callback, $count])
    call_user_func_array($callback, array_slice($args, 0, $count));
}
function add_shortcode($tag, $callback) { $GLOBALS['shortcode_tags'][$tag] = $callback; }
function do_shortcode($content) {
  return preg_replace_callback('/\\[(\\w+)\\]/', fn($m) => isset($GLOBALS['shortcode_tags'][$m[1]])
    ? call_user_func($GLOBALS['shortcode_tags'][$m[1]], [], null, $m[1]) : $m[0], $content);
}`;

export const MINI_WORDPRESS = SOURCE.replace(/\n\s*/g, ' ').trim();
