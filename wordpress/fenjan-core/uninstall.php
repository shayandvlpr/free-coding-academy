<?php
// با حذف افزونه، تنظیماتش هم پاک می‌شود. به پوشه‌ی پنل دست نمی‌زند.
defined( 'WP_UNINSTALL_PLUGIN' ) || exit;
delete_option( 'fenjan_settings' );
