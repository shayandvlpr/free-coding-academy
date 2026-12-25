<?php
/**
 * عضویت فقط با نوشتن ایمیل، بدون رمز و بدون کد.
 * عضوها کاربر وردپرس نیستند و هیچ دسترسی به پیشخوان ندارند. فقط ایمیل و پیشرفت درس‌ها ذخیره می‌شود.
 * چون ایمیل تأیید نمی‌شود، هر کسی با نوشتن یک ایمیل پیشرفت آن را می‌بیند. پس هیچ چیز خصوصی اینجا ذخیره نکن.
 */

defined( 'ABSPATH' ) || exit;

const FENJAN_DB     = '2';
const FENJAN_COOKIE = 'fenjan_member';
const FENJAN_STAY   = 180 * DAY_IN_SECONDS;

function fenjan_table( $name ) {
	global $wpdb;
	return $wpdb->prefix . 'fenjan_' . $name;
}

function fenjan_install() {
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$charset = $wpdb->get_charset_collate();
	dbDelta(
		'CREATE TABLE ' . fenjan_table( 'members' ) . " (
		id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
		email varchar(190) NOT NULL,
		created datetime NOT NULL,
		seen datetime NOT NULL,
		progress longtext NOT NULL,
		sessions text NOT NULL,
		PRIMARY KEY  (id),
		UNIQUE KEY email (email)
		) $charset;"
	);
	// نسخه‌های قبل کد ۶ رقمی و تنظیمات ایمیل داشتند. دیگر لازم نیستند.
	$wpdb->query( 'DROP TABLE IF EXISTS ' . fenjan_table( 'codes' ) );
	foreach ( array( 'fenjan_smtp', 'fenjan_smtp_ok', 'fenjan_smtp_down' ) as $name ) {
		delete_option( $name );
	}
	update_option( 'fenjan_db', FENJAN_DB );
}
add_action(
	'admin_init',
	function () {
		if ( FENJAN_DB !== get_option( 'fenjan_db' ) ) {
			fenjan_install();
		}
	},
	5
);

/** عضویت روشن است؟ */
function fenjan_members_on() {
	return ! empty( fenjan_settings()['members'] ) && FENJAN_DB === get_option( 'fenjan_db' );
}
/** بعد از درس اول عضویت لازم است؟ */
function fenjan_gate_on() {
	return fenjan_members_on() && ! empty( fenjan_settings()['gate'] );
}

/* ---------- پیشرفت ---------- */

/** هر چیزی که از مرورگر می‌آید: فقط شکل‌های شناخته‌شده نگه داشته می‌شود. */
function fenjan_clean_progress( $raw ) {
	$raw     = is_array( $raw ) ? $raw : array();
	$is_id   = function ( $id ) {
		return is_string( $id ) && preg_match( '/^(cpp|html|php|js|ai)-\d\d-\d\d-[a-z-]{1,40}$/', $id );
	};
	$lessons = array();
	foreach ( array_slice( is_array( $raw['lessons'] ?? null ) ? $raw['lessons'] : array(), 0, 400, true ) as $id => $lesson ) {
		if ( $is_id( $id ) && is_array( $lesson ) ) {
			$lessons[ $id ] = array(
				'step' => max( 0, min( 10, (int) ( $lesson['step'] ?? 0 ) ) ),
				'done' => ! empty( $lesson['done'] ),
			);
		}
	}
	return array(
		'lessons' => $lessons,
		'last'    => $is_id( $raw['last'] ?? null ) ? $raw['last'] : null,
		'beans'   => max( 0, min( 1000000, (int) ( $raw['beans'] ?? 0 ) ) ),
	);
}

/** دو پیشرفت را یکی می‌کند. هیچ درس تمام‌شده‌ای گم نمی‌شود. */
function fenjan_merge_progress( $old, $new ) {
	foreach ( $old['lessons'] as $id => $lesson ) {
		$other                 = $new['lessons'][ $id ] ?? $lesson;
		$new['lessons'][ $id ] = array(
			'step' => max( $lesson['step'], $other['step'] ),
			'done' => $lesson['done'] || $other['done'],
		);
	}
	$new['last']  = $new['last'] ?? $old['last'];
	$new['beans'] = max( $old['beans'], $new['beans'] );
	return $new;
}

function fenjan_read_progress( $member ) {
	return fenjan_clean_progress( json_decode( $member->progress, true ) );
}

/** چیزی که پنل درباره‌ی عضو می‌بیند */
function fenjan_member_view( $member ) {
	$progress = fenjan_read_progress( $member );
	// آرایه‌ی خالی PHP در JSON می‌شود []، ولی پنل {} می‌خواهد.
	$progress['lessons'] = (object) $progress['lessons'];
	return array( 'email' => $member->email, 'progress' => $progress );
}

/* ---------- نشست ---------- */

function fenjan_sessions( $member ) {
	$sessions = json_decode( $member->sessions, true );
	return array_values(
		array_filter(
			is_array( $sessions ) ? $sessions : array(),
			function ( $s ) {
				return ( $s['until'] ?? 0 ) > time();
			}
		)
	);
}

function fenjan_cookie( $value, $until ) {
	setcookie(
		FENJAN_COOKIE,
		$value,
		array( 'expires' => $until, 'path' => ADMIN_COOKIE_PATH, 'secure' => is_ssl(), 'httponly' => true, 'samesite' => 'Lax' )
	);
}

/** @return object|null عضوی که با این مرورگر وارد شده */
function fenjan_member() {
	global $wpdb;
	if ( ! preg_match( '/^(\d+):([a-f0-9]{64})$/', (string) wp_unslash( $_COOKIE[ FENJAN_COOKIE ] ?? '' ), $m ) ) {
		return null;
	}
	$member = $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . fenjan_table( 'members' ) . ' WHERE id = %d', $m[1] ) );
	foreach ( $member ? fenjan_sessions( $member ) : array() as $session ) {
		if ( hash_equals( $session['key'], hash( 'sha256', $m[2] ) ) ) {
			$member->key = $session['key'];
			return $member;
		}
	}
	return null;
}

function fenjan_update_member( $member, $data ) {
	global $wpdb;
	$wpdb->update( fenjan_table( 'members' ), $data + array( 'seen' => current_time( 'mysql', true ) ), array( 'id' => $member->id ) );
}

/* ---------- درخواست‌های پنل ---------- */

function fenjan_reply( $ok, $message = '', $more = array() ) {
	wp_send_json( array( 'ok' => $ok ) + ( $message ? array( 'message' => $message ) : array() ) + $more );
}

/** شمارنده‌ی ساده: هنوز جا دارد؟ */
function fenjan_allow( $key, $max, $seconds ) {
	$key   = 'fenjan_n_' . md5( $key );
	$count = (int) get_transient( $key );
	if ( $count >= $max ) {
		return false;
	}
	set_transient( $key, $count + 1, $seconds );
	return true;
}

/**
 * همه‌ی درخواست‌ها از این در می‌آیند. سرآیند X-Fenjan را فقط صفحه‌ی خودمان می‌تواند بفرستد،
 * پس سایت دیگری نمی‌تواند از طرف عضو کاری بکند (CSRF).
 */
function fenjan_route( $name, $handler ) {
	$run = function () use ( $handler ) {
		if ( 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) || empty( $_SERVER['HTTP_X_FENJAN'] ) ) {
			status_header( 403 );
			fenjan_reply( false, 'این درخواست از پنل نیامده.' );
		}
		$body = json_decode( (string) file_get_contents( 'php://input', false, null, 0, 100000 ), true );
		$handler( is_array( $body ) ? $body : array() );
	};
	add_action( "wp_ajax_fenjan_$name", $run );
	add_action( "wp_ajax_nopriv_fenjan_$name", $run );
}

function fenjan_body_email( $body ) {
	$email = strtolower( sanitize_email( is_string( $body['email'] ?? null ) ? trim( $body['email'] ) : '' ) );
	return is_email( $email ) && strlen( $email ) <= 190 ? $email : '';
}

fenjan_route(
	'enter',
	function ( $body ) {
		global $wpdb;
		$email = fenjan_body_email( $body );
		if ( ! $email ) {
			fenjan_reply( false, 'این ایمیل درست نیست.' );
		}
		// open یعنی: مشکل از ماست، پس فعلاً بدون عضویت راه بده تا کسی پشت در نماند.
		// در ایران خیلی‌ها یک IP مشترک دارند، پس سقف هر IP بزرگ است.
		if ( ! fenjan_members_on()
			|| ! fenjan_allow( 'ip:' . ( $_SERVER['REMOTE_ADDR'] ?? '' ), 200, HOUR_IN_SECONDS )
			|| ! fenjan_allow( 'all', 5000, DAY_IN_SECONDS ) ) {
			fenjan_reply( false, 'الان نمی‌تونم عضوت کنم. تقصیر تو نیست!', array( 'open' => true ) );
		}

		$members = fenjan_table( 'members' );
		$now     = current_time( 'mysql', true );
		$wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO $members (email, created, seen, progress, sessions) VALUES (%s, %s, %s, '{}', '[]')", $email, $now, $now ) );
		$member = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM $members WHERE email = %s", $email ) );
		if ( ! $member ) {
			fenjan_reply( false, 'ذخیره نشد. دوباره امتحان کن.', array( 'open' => true ) );
		}
		$token            = bin2hex( random_bytes( 32 ) );
		$sessions         = array_slice( fenjan_sessions( $member ), -4 ); // حداکثر ۵ دستگاه
		$sessions[]       = array( 'key' => hash( 'sha256', $token ), 'until' => time() + FENJAN_STAY );
		$member->progress = wp_json_encode( fenjan_merge_progress( fenjan_read_progress( $member ), fenjan_clean_progress( $body['progress'] ?? null ) ) );
		fenjan_update_member( $member, array( 'progress' => $member->progress, 'sessions' => wp_json_encode( $sessions ) ) );
		fenjan_cookie( $member->id . ':' . $token, time() + FENJAN_STAY );
		fenjan_reply( true, '', array( 'me' => fenjan_member_view( $member ) ) );
	}
);

/** درخواست‌هایی که فقط عضو واردشده می‌تواند بفرستد */
function fenjan_member_route( $name, $handler ) {
	fenjan_route(
		$name,
		function ( $body ) use ( $handler ) {
			$member = fenjan_member();
			if ( ! $member ) {
				fenjan_reply( false, 'اول وارد شو.' );
			}
			$handler( $member, $body );
			fenjan_reply( true );
		}
	);
}

fenjan_member_route(
	'save',
	function ( $member, $body ) {
		$new = fenjan_clean_progress( $body['progress'] ?? null );
		if ( empty( $body['reset'] ) ) {
			$new = fenjan_merge_progress( fenjan_read_progress( $member ), $new );
		}
		fenjan_update_member( $member, array( 'progress' => wp_json_encode( $new ) ) );
	}
);

fenjan_member_route(
	'leave',
	function ( $member ) {
		$left = array_filter(
			fenjan_sessions( $member ),
			function ( $s ) use ( $member ) {
				return $s['key'] !== $member->key;
			}
		);
		fenjan_update_member( $member, array( 'sessions' => wp_json_encode( array_values( $left ) ) ) );
		fenjan_cookie( '', 1 );
	}
);

fenjan_member_route(
	'remove',
	function ( $member ) {
		global $wpdb;
		$wpdb->delete( fenjan_table( 'members' ), array( 'id' => $member->id ) );
		fenjan_cookie( '', 1 );
	}
);

/* ---------- حذف عضو توسط مدیر ---------- */

add_action(
	'admin_post_fenjan_delete_member',
	function () {
		global $wpdb;
		$id = (int) ( $_POST['member'] ?? 0 );
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'اجازه نداری.' );
		}
		check_admin_referer( "fenjan_delete_$id" );
		$wpdb->delete( fenjan_table( 'members' ), array( 'id' => $id ) );
		wp_safe_redirect( admin_url( 'admin.php?page=fenjan#members' ) );
		exit;
	}
);
