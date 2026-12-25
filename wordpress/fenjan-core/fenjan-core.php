<?php
/**
 * Plugin Name: Fenjan Core (فنجان - پل اتصال)
 * Description: پنل آموزش فنجان را به وردپرس وصل می‌کند: تنظیمات، عضویت با ایمیل و ذخیره‌ی پیشرفت.
 * Version: 2.2.0
 * Requires PHP: 7.4
 * Author: Fenjan
 * License: GPL-2.0-or-later
 * Text Domain: fenjan-core
 *
 * کل افزونه سه هوک اصلی دارد (همان‌هایی که در درس‌های فنجان یاد می‌گیری):
 *   admin_menu           منوی «فنجان» را به پیشخوان اضافه می‌کند
 *   admin_init           فرم تنظیمات را به وردپرس معرفی می‌کند
 *   wp_ajax_fenjan_...   به درخواست‌های پنل جواب می‌دهد
 *
 * mail.php     فرستادن ایمیل با SMTP
 * members.php  عضویت، ورود با کد و پیشرفت عضوها
 */

defined( 'ABSPATH' ) || exit;

require __DIR__ . '/mail.php';
require __DIR__ . '/members.php';
register_activation_hook( __FILE__, 'fenjan_install' );

const FENJAN_OPTION = 'fenjan_settings';
const FENJAN_TRACKS = array(
	'cpp' => array( 'مبانی برنامه‌نویسی', 'با ++C، از صفر' ),
	'html' => array( 'HTML و CSS', 'ظاهر سایت، از اولین برچسب' ),
	'php' => array( 'PHP و وردپرس', 'بک‌اند، هوک‌ها و افزونه' ),
	'js'  => array( 'React', 'فرانت (درس‌هاش به‌زودی)' ),
	'ai'  => array( 'ساختن با هوش مصنوعی', 'بدون کد، از ایده تا انتشار' ),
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
		'members'   => true,
		'gate'      => true,
	);
	return array_merge( $defaults, (array) get_option( FENJAN_OPTION, array() ) );
}

/* ---------- وردپرس ← پنل ---------- */

/** پنل این آدرس را می‌خواند: wp-admin/admin-ajax.php?action=fenjan_config */
function fenjan_send_config() {
	$s      = fenjan_settings();
	$on     = fenjan_members_on();
	$member = $on ? fenjan_member() : null;
	wp_send_json(
		array(
			'notice'   => $s['notice'],
			'support'  => $s['support'],
			'home'     => $s['home'],
			'homeName' => $s['home_name'],
			'tracks'   => array_values( $s['tracks'] ),
			'members'  => $on,
			'gate'     => fenjan_gate_on(),
			'me'       => $member ? fenjan_member_view( $member ) : null,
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
		'members'   => ! empty( $input['members'] ),
		'gate'      => ! empty( $input['gate'] ),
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

function fenjan_switch( $name, $label, $help, $on ) {
	printf(
		'<label class="fj-row"><span><b>%s</b><small>%s</small></span><input type="checkbox" role="switch" name="%s[%s]" value="1" %s></label>',
		esc_html( $label ),
		esc_html( $help ),
		esc_attr( FENJAN_OPTION ),
		esc_attr( $name ),
		checked( $on, true, false )
	);
}

function fenjan_render_mail( $ready ) {
	$smtp   = fenjan_smtp();
	$name   = FENJAN_SMTP;
	$result = get_transient( 'fenjan_test_' . get_current_user_id() );
	delete_transient( 'fenjan_test_' . get_current_user_id() );
	?>
	<section class="fj-card" id="mail">
		<h3>ایمیل سایت <span class="fj-badge <?php echo $ready ? 'fj-ok' : ''; ?>"><?php echo $ready ? 'کار می‌کند' : 'هنوز وصل نیست'; ?></span></h3>
		<p>در cPanel، بخش Email Accounts یک ایمیل بساز (مثلاً hello@) و مشخصاتش را اینجا بگذار. کد ورود عضوها از همین ایمیل می‌رود.</p>
		<?php if ( $result ) : ?>
			<p class="fj-note <?php echo 'ok' === $result ? 'fj-ok' : 'fj-bad'; ?>"><?php echo 'ok' === $result ? 'ایمیل آزمایشی رفت. اگر رسید، کار تمام است.' : 'نرفت. جواب سرور: ' . esc_html( $result ); ?></p>
		<?php elseif ( $ready && get_option( FENJAN_SMTP_DOWN ) ) : ?>
			<p class="fj-note fj-bad">آخرین ایمیل نرفت. تا درست شود، همه بدون عضویت می‌توانند ادامه بدهند.</p>
		<?php endif; ?>
		<form method="post" action="options.php" autocomplete="off">
			<?php settings_fields( 'fenjan_smtp' ); ?>
			<label class="fj-field"><span>آدرس ایمیل</span><input type="email" dir="ltr" name="<?php echo esc_attr( $name ); ?>[user]" value="<?php echo esc_attr( $smtp['user'] ); ?>" autocomplete="off"></label>
			<label class="fj-field"><span>رمز ایمیل</span>
				<?php if ( defined( 'FENJAN_SMTP_PASS' ) ) : ?>
					<small>از wp-config.php خوانده می‌شود.</small>
				<?php else : ?>
					<small><?php echo $smtp['pass'] ? 'ذخیره شده. برای عوض کردن، رمز تازه را بنویس.' : 'همان رمزی که در cPanel گذاشتی.'; ?></small>
					<input type="password" dir="ltr" name="<?php echo esc_attr( $name ); ?>[pass]" value="" autocomplete="new-password">
				<?php endif; ?>
			</label>
			<label class="fj-field"><span>سرور</span><small>معمولاً لازم نیست عوضش کنی.</small><input type="text" dir="ltr" name="<?php echo esc_attr( $name ); ?>[host]" value="<?php echo esc_attr( $smtp['host'] ); ?>"></label>
			<div class="fj-field"><span>پورت</span>
				<div class="fj-pick">
					<?php foreach ( array( 465, 587 ) as $port ) : ?>
						<label><input type="radio" name="<?php echo esc_attr( $name ); ?>[port]" value="<?php echo (int) $port; ?>" <?php checked( (int) $smtp['port'], $port ); ?>><span><?php echo (int) $port; ?></span></label>
					<?php endforeach; ?>
				</div>
			</div>
			<button type="submit" class="fj-key fj-main">ذخیره‌ی ایمیل</button>
		</form>
		<?php if ( $smtp['user'] && $smtp['pass'] ) : ?>
			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="fenjan_test_mail">
				<?php wp_nonce_field( 'fenjan_test_mail' ); ?>
				<label class="fj-field"><span>ایمیل آزمایشی به</span><input type="email" dir="ltr" name="to" required value="<?php echo esc_attr( wp_get_current_user()->user_email ); ?>"></label>
				<button type="submit" class="fj-key fj-dark">بفرست و روشن کن</button>
			</form>
		<?php endif; ?>
	</section>
	<?php
}

function fenjan_render_members() {
	global $wpdb;
	if ( FENJAN_DB !== get_option( 'fenjan_db' ) ) {
		return;
	}
	$table = fenjan_table( 'members' );
	$total = (int) $wpdb->get_var( "SELECT COUNT(*) FROM $table" );
	?>
	<section class="fj-card" id="members">
		<h3>عضوها <span class="fj-badge"><?php echo esc_html( number_format_i18n( $total ) ); ?></span></h3>
		<?php if ( ! $total ) : ?>
			<p>هنوز کسی عضو نشده.</p>
		<?php endif; ?>
		<?php foreach ( $wpdb->get_results( "SELECT * FROM $table ORDER BY seen DESC LIMIT 50" ) as $member ) : ?>
			<div class="fj-row fj-member">
				<span><b dir="ltr"><?php echo esc_html( $member->email ); ?></b><small>
					<?php
					$done = count( array_filter( array_column( fenjan_read_progress( $member )['lessons'], 'done' ) ) );
					printf( '%s درس تمام‌شده، آخرین بار %s پیش', esc_html( number_format_i18n( $done ) ), esc_html( human_time_diff( strtotime( $member->seen . ' UTC' ) ) ) );
					?>
				</small></span>
				<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" onsubmit="return confirm('این عضو و پیشرفتش برای همیشه حذف شود؟')">
					<input type="hidden" name="action" value="fenjan_delete_member">
					<input type="hidden" name="member" value="<?php echo (int) $member->id; ?>">
					<?php wp_nonce_field( 'fenjan_delete_' . (int) $member->id ); ?>
					<button type="submit" class="fj-quiet">حذف</button>
				</form>
			</div>
		<?php endforeach; ?>
	</section>
	<?php
}

function fenjan_render_page() {
	$s     = fenjan_settings();
	$ready = file_exists( fenjan_path( 'index.html' ) );
	$mail  = fenjan_mail_ready();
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
				<h3>عضویت با ایمیل</h3>
				<?php
				fenjan_switch( 'members', 'عضویت روشن باشد', $mail ? 'ایمیل کار می‌کند، پس الان فعال است.' : 'تا ایمیل آزمایشی نرسد، در سایت دیده نمی‌شود.', $s['members'] );
				fenjan_switch( 'gate', 'بعد از درس اول، عضویت لازم باشد', 'خاموش باشد، عضویت اختیاری است.', $s['gate'] );
				?>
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
		<?php
		fenjan_render_mail( $mail );
		fenjan_render_members();
		?>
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
