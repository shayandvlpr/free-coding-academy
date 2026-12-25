<?php
/**
 * Plugin Name: Fenjan Core (فنجان - پل اتصال)
 * Description: پنل آموزش فنجان را به وردپرس وصل می‌کند: تنظیمات اینجا ذخیره می‌شود و پنل آن را می‌خواند.
 * Version: 1.0.0
 * Requires PHP: 7.4
 * Author: Fenjan
 * License: GPL-2.0-or-later
 * Text Domain: fenjan-core
 *
 * کل افزونه سه هوک اصلی دارد (همان‌هایی که در درس‌های فنجان یاد می‌گیری):
 *   admin_menu           منوی «فنجان» را به پیشخوان اضافه می‌کند
 *   admin_init           فرم تنظیمات را به وردپرس معرفی می‌کند
 *   wp_ajax_fenjan_...   تنظیمات را به پنل تحویل می‌دهد
 */

defined( 'ABSPATH' ) || exit;

const FENJAN_OPTION = 'fenjan_settings';
const FENJAN_TRACKS = array(
	'cpp' => array( 'مبانی برنامه‌نویسی', 'با ++C، از صفر' ),
	'php' => array( 'PHP و وردپرس', 'بک‌اند، هوک‌ها و افزونه' ),
	'js'  => array( 'React', 'فرانت (درس‌هاش به‌زودی)' ),
);

/** پوشه‌ی پنل، کنار خود وردپرس */
function fenjan_path( $file = '' ) {
	return ABSPATH . 'fenjan/' . $file;
}
function fenjan_url( $file = '' ) {
	return site_url( '/fenjan/' . $file );
}

function fenjan_settings() {
	$defaults = array(
		'notice'    => '',
		'support'   => '',
		'home'      => home_url( '/' ),
		'home_name' => get_bloginfo( 'name' ),
		'tracks'    => array_keys( FENJAN_TRACKS ),
	);
	return array_merge( $defaults, (array) get_option( FENJAN_OPTION, array() ) );
}

/* ---------- وردپرس ← پنل ---------- */

/** پنل این آدرس را می‌خواند: wp-admin/admin-ajax.php?action=fenjan_config */
function fenjan_send_config() {
	$s = fenjan_settings();
	wp_send_json(
		array(
			'notice'   => $s['notice'],
			'support'  => $s['support'],
			'home'     => $s['home'],
			'homeName' => $s['home_name'],
			'tracks'   => array_values( $s['tracks'] ),
			// فقط مدیر، دکمه‌ی «تنظیمات مدیر» را در پنل می‌بیند.
			'admin'    => current_user_can( 'manage_options' ) ? admin_url( 'admin.php?page=fenjan' ) : '',
		)
	);
}
add_action( 'wp_ajax_fenjan_config', 'fenjan_send_config' );        // کاربر واردشده
add_action( 'wp_ajax_nopriv_fenjan_config', 'fenjan_send_config' ); // مهمان

/* ---------- ذخیره‌ی تنظیمات ---------- */

add_action(
	'admin_init',
	function () {
		register_setting( 'fenjan', FENJAN_OPTION, array( 'sanitize_callback' => 'fenjan_sanitize' ) );
	}
);

/** هر چیزی که از فرم می‌آید اول تمیز می‌شود، بعد ذخیره. */
function fenjan_sanitize( $input ) {
	$input  = is_array( $input ) ? $input : array();
	$tracks = array_values( array_intersect( array_keys( FENJAN_TRACKS ), (array) ( $input['tracks'] ?? array() ) ) );
	if ( ! $tracks ) {
		add_settings_error( 'fenjan', 'tracks', 'حداقل یک بخش باید روشن باشد. همه روشن ماندند.' );
		$tracks = array_keys( FENJAN_TRACKS );
	}
	return array(
		'notice'    => sanitize_text_field( $input['notice'] ?? '' ),
		'support'   => esc_url_raw( trim( $input['support'] ?? '' ), array( 'http', 'https' ) ),
		'home'      => esc_url_raw( trim( $input['home'] ?? '' ), array( 'http', 'https' ) ),
		'home_name' => sanitize_text_field( $input['home_name'] ?? '' ),
		'tracks'    => $tracks,
	);
}

/* ---------- صفحه‌ی تنظیمات ---------- */

add_action(
	'admin_menu',
	function () {
		$page = add_menu_page( 'فنجان', 'فنجان', 'manage_options', 'fenjan', 'fenjan_render_page', 'dashicons-coffee', 58 );
		// فایل ظاهر فقط در همین صفحه بار شود، نه در کل پیشخوان.
		add_action(
			"admin_print_styles-$page",
			function () {
				wp_enqueue_style( 'fenjan-admin', plugins_url( 'admin.css', __FILE__ ), array(), (string) filemtime( __DIR__ . '/admin.css' ) );
			}
		);
	}
);

function fenjan_field( $name, $label, $help, $value, $type = 'text' ) {
	printf(
		'<label class="fj-field"><span>%s</span><small>%s</small><input type="%s" name="%s[%s]" value="%s" %s></label>',
		esc_html( $label ),
		esc_html( $help ),
		esc_attr( $type ),
		esc_attr( FENJAN_OPTION ),
		esc_attr( $name ),
		esc_attr( $value ),
		'url' === $type ? 'dir="ltr" placeholder="https://"' : ''
	);
}

function fenjan_render_page() {
	$s     = fenjan_settings();
	$ready = file_exists( fenjan_path( 'index.html' ) );
	?>
	<div class="wrap fenjan" dir="rtl">
		<h1 class="screen-reader-text">تنظیمات فنجان</h1>
		<?php settings_errors(); ?>
		<header class="fj-hero">
			<img src="<?php echo esc_url( fenjan_url( 'icon.svg' ) ); ?>" alt="" width="64" height="64">
			<div>
				<h2>فنجان</h2>
				<p><?php echo $ready ? 'پنل آموزش سر جاشه و به وردپرس وصله.' : 'پوشه‌ی fenjan کنار وردپرس پیدا نشد. فایل‌های پنل را آنجا بگذار.'; ?></p>
			</div>
			<a class="fj-key fj-main" href="<?php echo esc_url( fenjan_url() ); ?>" target="_blank" rel="noopener">باز کردن پنل</a>
		</header>

		<form method="post" action="options.php">
			<?php settings_fields( 'fenjan' ); ?>
			<section class="fj-card">
				<h3>بخش‌هایی که دیده می‌شن</h3>
				<?php foreach ( FENJAN_TRACKS as $id => $track ) : ?>
					<label class="fj-row">
						<span><b><?php echo esc_html( $track[0] ); ?></b><small><?php echo esc_html( $track[1] ); ?></small></span>
						<input type="checkbox" role="switch" name="<?php echo esc_attr( FENJAN_OPTION ); ?>[tracks][]" value="<?php echo esc_attr( $id ); ?>" <?php checked( in_array( $id, $s['tracks'], true ) ); ?>>
					</label>
				<?php endforeach; ?>
			</section>

			<section class="fj-card">
				<h3>پیام و لینک‌ها</h3>
				<?php
				fenjan_field( 'notice', 'پیام بالای صفحه', 'خالی باشد، چیزی نشان داده نمی‌شود.', $s['notice'] );
				fenjan_field( 'home', 'لینک برگشت به سایت', 'پایین پنل دیده می‌شود.', $s['home'], 'url' );
				fenjan_field( 'home_name', 'اسم این لینک', 'مثلاً: استدیو آبی‌ترین ماه', $s['home_name'] );
				fenjan_field( 'support', 'لینک پشتیبانی', 'تلگرام یا هر آدرس دیگر.', $s['support'], 'url' );
				?>
			</section>
			<button type="submit" class="fj-key fj-main">ذخیره</button>
		</form>
	</div>
	<?php
}

/** لینک «تنظیمات» در صفحه‌ی افزونه‌ها. این هوک filter است: لینک‌ها را می‌گیرد و با return پس می‌دهد. */
add_filter(
	'plugin_action_links_' . plugin_basename( __FILE__ ),
	function ( $links ) {
		array_unshift( $links, sprintf( '<a href="%s">تنظیمات</a>', esc_url( admin_url( 'admin.php?page=fenjan' ) ) ) );
		return $links;
	}
);
