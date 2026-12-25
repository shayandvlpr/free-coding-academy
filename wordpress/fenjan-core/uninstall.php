<?php
// با حذف افزونه، تنظیمات و رمز ایمیل پاک می‌شود. به پوشه‌ی پنل و جدول عضوها دست نمی‌زند
// تا با یک نصب دوباره، پیشرفت کسی از دست نرود.
defined( 'WP_UNINSTALL_PLUGIN' ) || exit;
foreach ( array( 'fenjan_settings', 'fenjan_smtp', 'fenjan_smtp_ok', 'fenjan_smtp_down', 'fenjan_db' ) as $name ) {
	delete_option( $name );
}
