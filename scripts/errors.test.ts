/** پیام‌های فارسی را با خطای واقعی موتورها می‌سنجد: node --test scripts/errors.test.ts */
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { explain } from '../src/engines/errors.ts';
import { frameLines, isRightOrder, normalize, withoutComments, wrap } from '../src/lessons/grade.ts';
import { createNodeEngine } from './node-engine.ts';

const frames = {
  cpp: { before: '#include <iostream>\nusing namespace std;\n\nint main() {', after: '}' },
  php: { before: '<?php', after: '' },
  wp: { before: '<?php', after: 'do_action("wp_footer");', with: 'wordpress' as const },
};
const engines = { cpp: await createNodeEngine('cpp', 3), php: await createNodeEngine('php', 3) };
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
];

for (const [kind, name, code, message, line] of cases) {
  test(`${kind}: ${name}`, async () => {
    const language = kind === 'cpp' ? 'cpp' : 'php';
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
