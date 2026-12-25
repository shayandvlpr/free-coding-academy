/** پیام‌های فارسی را با خطای واقعی موتورها می‌سنجد: node --test scripts/errors.test.ts */
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { explain } from '../src/engines/errors.ts';
import { createHtmlEngine, matchesPage, parsePage } from '../src/engines/html/page.ts';
import { frameLines, isRightOrder, normalize, withoutComments, wrap } from '../src/lessons/grade.ts';
import { createNodeEngine } from './node-engine.ts';

const frames = {
  cpp: { before: '#include <iostream>\nusing namespace std;\n\nint main() {', after: '}' },
  php: { before: '<?php', after: '' },
  wp: { before: '<?php', after: 'do_action("wp_footer");', with: 'wordpress' as const },
  html: { before: '', after: '' },
  css: { before: '<p>چای</p>\n<b>کیک</b>\n<style>', after: '</style>' },
};
const engines = { cpp: await createNodeEngine('cpp', 3), php: await createNodeEngine('php', 3), html: createHtmlEngine() };
after(() => { engines.cpp.close(); engines.php.close(); });

const cases: [keyof typeof frames, string, string, RegExp, number][] = [
  ['cpp', '; جا افتاده', 'int tea = 50000\ncout << tea;', /; کم داره/, 1],
  ['cpp', 'اسم اشتباه', 'int coffee = 1;\ncout << cofee;', /«cofee».*«coffee»/, 2],
  ['cpp', 'cout اشتباه', 'cot << 5;', /«cot».*«cout»/, 1],
  ['cpp', '" بسته نشده', 'cout << "Salam;', /نبستی/, 1],
  ['cpp', 'متن در int', 'int x = "Ali";', /string/, 1],
  ['cpp', 'عدد در string', 'string x = 5;', /فقط متن/, 1],
  ['cpp', 'فلش cin', 'int a;\ncin << a;', /cin برعکسه/, 2],
  ['cpp', 'دو بار ساختن', 'int a = 1;\nint a = 2;', /قبلاً ساختی/, 2],
  ['cpp', 'نوع اشتباه', 'itn a = 1;', /«int»/, 1],
  ['cpp', 'پرانتز', 'cout << (1 + 2;', /\( باز کردی/, 1],
  ['cpp', '} اضافه', 'cout << 1; }', /\} اضافه/, 1],
  ['cpp', 'تقسیم بر صفر', 'int a = 0;\ncout << 5 / a;', /صفر/, 0],
  ['php', '; جا افتاده', 'echo "a"\necho "b";', /خط قبلی یه ;/, 1],
  ['php', '; قبل از متغیر', '$a = 1\n$b = 2;', /خط قبلی یه ;/, 1],
  ['php', 'متغیر اشتباه', '$coffee = 1;\necho $cofee;', /«\$cofee».*«\$coffee»/, 2],
  ['php', 'تابع اشتباه', 'ecoh("a");', /«ecoh».*«echo»/, 1],
  ['php', 'جمع متن و عدد', 'echo "Jam: " + 5;', /نقطه/, 1],
  ['php', '{ باز', 'if (1 > 0) {\n  echo "a";', /\{ باز کردی/, 1],
  ['php', '$ جا افتاده', '$tea = 5;\necho tea;', /یه \$ بذار/, 2],
  ['php', 'تقسیم بر صفر', 'echo 5 / 0;', /صفر/, 1],
  ['php', '} اضافه', 'echo 1;\n}', /\} اضافه/, 2],
  ['wp', 'اسم تابع هوک', 'function tamas() {\n}\nadd_action("wp_footer", "tammas");', /«tammas».*«tamas»/, 3],
  ['wp', 'شماره‌ی خط با وردپرس', '$a = 1;\necho $b;', /«\$b»/, 2],
  ['html', 'بسته نشده', '<h1>a</h1>\n<p>b', /«<p>».*«<\/p>»/, 2],
  ['html', 'بستن با اسم دیگر', '<h2>a</h3>', /«<\/h3>».*باز نشده/, 1],
  ['html', 'به‌جای بستن، باز کردن', '<h1>a<h1>', /ولی نبستی/, 1],
  ['html', '> جا افتاده', '<ul>\n  <li\n</ul>', /یه > کم داره/, 2],
  ['html', '" جا افتاده', '<a href="menu.html>منو</a>', /یه " رو/, 1],
  ['html', '" جا افتاده، با یکی دیگر بعدش', '<img src="a.jpg>\n<img src="b.jpg">', /یه " رو/, 1],
  ['html', 'برچسب اشتباه', '<buton>a</buton>', /«buton».*«button»/, 1],
  ['html', 'div داخل p', '<p><div>a</div></p>', /جا نمی‌شه/, 1],
  ['html', '< تنها', '<h1>a< /h1>', /< تنها/, 1],
  ['css', '; جا افتاده', 'p {\n  color: red\n  padding: 2px;\n}', /«color» یه ; کم/, 2],
  ['css', ': جا افتاده', 'p {\n  color red;\n}', /«color».*یه :/, 2],
  ['css', 'اسم اشتباه', 'p {\n  colr: red;\n}', /«colr».*«color»/, 2],
  ['css', 'رنگ اشتباه', 'p {\n  color: oragne;\n}', /«oragne».*«orange»/, 2],
  ['css', 'واحد', 'p {\n  margin: 0 20;\n}', /20px/, 2],
  ['css', 'مقدار اشتباه', 'p {\n  text-align: middle;\n}', /«text-align».*«middle»/, 2],
  ['css', '} نبسته', 'p {\n  color: red;', /\{ باز کردی/, 1],
  ['css', '{ جا افتاده', 'p\n  color: red;\n}', /بعد از «p» یه \{/, 1],
  ['css', '} اضافه', 'p { color: red; }\n}', /\} اضافه/, 2],
];

for (const [kind, name, code, message, line] of cases) {
  test(`${kind}: ${name}`, async () => {
    const language = kind === 'wp' ? 'php' : kind === 'css' ? 'html' : kind;
    const { errors } = await engines[language].run(wrap(frames[kind], code));
    const found = explain(language, errors, code, frameLines(frames[kind]));
    assert.match(found.message, message, errors);
    assert.equal(found.line ?? 0, line, errors);
  });
}

test('مقایسه‌ی خروجی سخت‌گیر نیست', () => {
  assert.equal(normalize('۱۲  \nعلي ك\n\n'), '12\nعلی ک');
  assert.notEqual(normalize('a b'), normalize('ab'));
});
test('کد داخل توضیح حساب نیست، ولی // داخل متن می‌ماند', () => {
  assert.equal(withoutComments('a; // total = 1\n"http://x";'), 'a; \n"http://x";');
});
test('خط‌های آزاد در order', () => {
  const step = { type: 'order' as const, question: 'q', lines: ['a', 'b', 'c'], output: '', free: [[0, 1]] };
  assert.ok(isRightOrder(step, [1, 0, 2]));
  assert.ok(!isRightOrder(step, [0, 2, 1]));
});
test('CSS: نزدیک‌ترین دستور برنده است و @media اندازه دارد', () => {
  const page = parsePage('<div class="a"><p id="x">چای</p></div><style>p{color:red}.a p{color:blue}p{color:green}@media (max-width: 600px){#x{color:gold}}</style>');
  assert.ok(matchesPage(page, { find: 'p', style: { color: '^gold$' }, width: 360 }));
  assert.ok(matchesPage(page, { find: '.a > p', style: { color: '^blue$' }, width: 1000 }));
  assert.ok(!matchesPage(page, { find: 'ul p' }));
});
