<?php
/**
 * فرستادن ایمیل فنجان. هاست تابع mail() را بسته، پس با SMTP یک صندوق ایمیل واقعی می‌فرستیم.
 * این تنظیم فقط روی ایمیل‌های خود فنجان اثر دارد، نه بقیه‌ی سایت.
 */

defined( 'ABSPATH' ) || exit;

const FENJAN_SMTP    = 'fenjan_smtp';    // host, port, user, pass
const FENJAN_SMTP_OK = 'fenjan_smtp_ok'; // اثر انگشت تنظیماتی که ایمیل آزمایشی‌اش رسید
const FENJAN_SMTP_DOWN = 'fenjan_smtp_down'; // آخرین ارسال ناموفق بود؟

function fenjan_smtp() {
	$host = preg_replace( '/^(www|studio)\./', '', (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
	$s    = array_merge(
		array( 'host' => 'mail.' . $host, 'port' => 465, 'user' => '', 'pass' => '' ),
		(array) get_option( FENJAN_SMTP, array() )
	);
	// اگر رمز را در wp-config.php بنویسی، در دیتابیس ذخیره نمی‌شود: define( 'FENJAN_SMTP_PASS', '...' );
	if ( defined( 'FENJAN_SMTP_PASS' ) ) {
		$s['pass'] = FENJAN_SMTP_PASS;
	}
	return $s;
}

function fenjan_smtp_print( $s ) {
	return wp_hash( implode( '|', array( $s['host'], $s['port'], $s['user'], $s['pass'] ) ) );
}

/** ایمیل آزمایشی با همین تنظیمات رسیده؟ عضویت فقط آن‌وقت روشن می‌شود. */
function fenjan_mail_ready() {
	$s = fenjan_smtp();
	return $s['user'] && $s['pass'] && hash_equals( fenjan_smtp_print( $s ), (string) get_option( FENJAN_SMTP_OK, '' ) );
}

/** @return true|string درست یا متن خطا */
function fenjan_mail( $to, $subject, $html ) {
	$error = '';
	$setup = function ( $mailer ) {
		$s = fenjan_smtp();
		$mailer->isSMTP();
		$mailer->Host       = $s['host'];
		$mailer->Port       = (int) $s['port'];
		$mailer->SMTPSecure = 465 === (int) $s['port'] ? 'ssl' : 'tls';
		$mailer->SMTPAuth   = true;
		$mailer->Username   = $s['user'];
		$mailer->Password   = $s['pass'];
		$mailer->Timeout    = 15;
		$mailer->setFrom( $s['user'], 'فنجان', true );
	};
	$fail  = function ( $e ) use ( &$error ) {
		$error = $e->get_error_message();
	};
	add_action( 'phpmailer_init', $setup, 99 );
	add_action( 'wp_mail_failed', $fail );
	$sent = wp_mail( $to, $subject, $html, array( 'Content-Type: text/html; charset=UTF-8' ) );
	remove_action( 'phpmailer_init', $setup, 99 );
	remove_action( 'wp_mail_failed', $fail );

	if ( (bool) get_option( FENJAN_SMTP_DOWN ) === $sent ) {
		update_option( FENJAN_SMTP_DOWN, $sent ? '' : '1' );
	}
	return $sent ? true : ( $error ? $error : 'ارسال نشد.' );
}

function fenjan_mail_body( $title, $big, $note ) {
	return '<!doctype html><html lang="fa" dir="rtl"><body style="margin:0;padding:24px;background:#eceefa;font-family:Vazirmatn,Tahoma,sans-serif;color:#1c1e42">'
		. '<div style="max-width:440px;margin:auto;background:#fff;border-radius:24px;padding:28px;text-align:center">'
		. '<p style="font-size:18px;margin:0 0 16px">' . esc_html( $title ) . '</p>'
		. '<p dir="ltr" style="font-size:34px;font-weight:bold;letter-spacing:8px;margin:0 0 16px;background:#fff1e0;border-radius:16px;padding:14px">' . esc_html( $big ) . '</p>'
		. '<p style="font-size:14px;line-height:1.9;color:#5a5e88;margin:0">' . esc_html( $note ) . '</p></div></body></html>';
}

/* ---------- تنظیمات و ایمیل آزمایشی ---------- */

add_action(
	'admin_init',
	function () {
		register_setting( 'fenjan_smtp', FENJAN_SMTP, array( 'sanitize_callback' => 'fenjan_sanitize_smtp' ) );
	}
);

function fenjan_sanitize_smtp( $input ) {
	$input = is_array( $input ) ? $input : array();
	$old   = (array) get_option( FENJAN_SMTP, array() );
	$port  = (int) ( $input['port'] ?? 465 );
	$pass  = (string) ( $input['pass'] ?? '' );
	return array(
		'host' => preg_replace( '/[^a-z0-9.\-]/i', '', (string) ( $input['host'] ?? '' ) ),
		'port' => in_array( $port, array( 465, 587 ), true ) ? $port : 465,
		'user' => sanitize_email( $input['user'] ?? '' ),
		// خالی یعنی «همان رمز قبلی». رمز ذخیره‌شده هیچ‌وقت در صفحه چاپ نمی‌شود.
		'pass' => '' !== $pass ? $pass : (string) ( $old['pass'] ?? '' ),
	);
}

add_action(
	'admin_post_fenjan_test_mail',
	function () {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'اجازه نداری.' );
		}
		check_admin_referer( 'fenjan_test_mail' );
		$to     = sanitize_email( wp_unslash( $_POST['to'] ?? '' ) );
		$result = is_email( $to )
			? fenjan_mail( $to, 'ایمیل آزمایشی فنجان', fenjan_mail_body( 'ایمیل فنجان کار می‌کنه!', '☕', 'حالا عضویت با ایمیل روشنه.' ) )
			: 'این ایمیل درست نیست.';
		if ( true === $result ) {
			update_option( FENJAN_SMTP_OK, fenjan_smtp_print( fenjan_smtp() ), false );
		}
		set_transient( 'fenjan_test_' . get_current_user_id(), true === $result ? 'ok' : $result, 60 );
		wp_safe_redirect( admin_url( 'admin.php?page=fenjan#mail' ) );
		exit;
	}
);
