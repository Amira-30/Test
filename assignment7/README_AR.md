# Assignment 7: JS Challenges (حل وشرح الـ 20 سؤال)

الملفات في الفولدر:
- `solutions.js`: الحلول الـ 20 كلها، كل سؤال في function برقمه.
- `README_AR.md`: الملف ده، شرح كل سؤال.
- `index.html`: صفحة تفتحيها في المتصفح للمراجعة.

## إزاي تشغّلي الكود

**على المنصة:** افتحي السؤال، انسخي الكود اللي جوه الـ function (من غير سطر `function qN() {` والقوس الأخير) والصقيه في المحرر. المنصة هي اللي بتدّي الـ prompt القيم.

**على جهازك بـ Node:** `node solutions.js 5` وبعدين اكتبي المدخلات واحد في كل سطر (مثلًا للسؤال 5 اكتبي 60 ثم 70 ثم 55). أو اعملي `echo -e "60\n70\n55" | node solutions.js 5`.

## ملاحظات مهمة قبل ما تبدئي

- `prompt()` بترجّع **نص (string)** دايمًا، علشان كده بنستخدم `Number()` قبل أي حساب.
- المنصة بتقارن الناتج **حرف بحرف** (مسافات، علامات، أسطر)، فالصيغة لازم تكون زي المطلوب بالظبط.
- الأسئلة اللي ناتجها أكتر من سطر (7، 18، 19، 20) بنجمّع الناتج في نص واحد ونطبعه بـ `console.log` مرة واحدة.
- في سؤالين الأمثلة المعروضة على المنصة فيها اختلاف بسيط عن حالات الاختبار الفعلية: سؤال 1 (مثال Sara 25 مكتوب 1999 بينما الاختبار 2001، يعني السنة الحالية ناقص السن) وسؤال 2 (500 جنيه = $10.58 في المثال و $10.59 في الاختبار، والحساب الصحيح 10.59). الحل بيطابق الحساب الصحيح وحالات الاختبار.
- كل الحلول اتجربت في Node على كل حالات الاختبار (الظاهرة والمخفية) وعدّت كلها.

---

## سؤال 1: Personalized Greeting

**المطلوب:** Ask user for their name and age, then display a personalized message using console.log()

**أمثلة:**

```
name = "Ahmed", age = "20"  ->  "Hello Ahmed! You are 20 years old and you were born around 2006"
name = "Sara", age = "25"  ->  "Hello Sara! You are 25 years old and you were born around 1999"
```

**الحل:**

```js
let name = prompt("Enter your name:");
let age = Number(prompt("Enter your age:"));
let birthYear = new Date().getFullYear() - age;
console.log("Hello " + name + "! You are " + age + " years old and you were born around " + birthYear);
```

**الشرح:** بنسأل المستخدم عن الاسم والسن بـ prompt() وبنخزن كل واحد في متغير (variable). الـ prompt بيرجّع دايمًا نص (string) فحوّلنا السن لرقم بـ Number() عشان نقدر نعمل عليه عملية طرح. سنة الميلاد التقريبية = السنة الحالية (new Date().getFullYear()) ناقص السن. وبعدين بندمج النصوص والمتغيرات بالعلامة + (string concatenation) ونطبع بـ console.log().

**المفاهيم:** prompt()، variables، arithmetic operators، string concatenation، console.log()

---

## سؤال 2: Currency Converter

**المطلوب:** Currency converter: get amount in EGP, convert to USD, EUR, GBP. USD=47.22, EUR=54.35, GBP=61.95

**أمثلة:**

```
egp = "1000"  ->  "1000 EGP = $21.18 USD, €18.40 EUR, £16.14 GBP"
egp = "500"  ->  "500 EGP = $10.58 USD, €9.20 EUR, £8.07 GBP"
```

**الحل:**

```js
let egp = Number(prompt("Enter the amount in EGP:"));
let usd = (egp / 47.22).toFixed(2);
let eur = (egp / 54.35).toFixed(2);
let gbp = (egp / 61.95).toFixed(2);
console.log(`${egp} EGP = $${usd} USD, €${eur} EUR, £${gbp} GBP`);
```

**الشرح:** المبلغ بالجنيه بنقسمه على سعر كل عملة (لأن السعر معناه كام جنيه بيساوي دولار واحد). toFixed(2) بتقرّب الناتج لرقمين بعد العلامة العشرية وبترجّعه كنص زي ما السؤال عايز (21.18). استخدمنا template literal (علامة الـ backtick) عشان ندخل المتغيرات جوه النص بـ ${...}. ولاحظي إن علامة $ قبل ${usd} هي علامة الدولار الحرفية.

**المفاهيم:** prompt()، Number()، arithmetic operators، variables، string formatting

---

## سؤال 3: Even or Odd Checker

**المطلوب:** Get a number from user, check if it's even or odd, display result

**أمثلة:**

```
"24"  ->  "24 is an even number"
"17"  ->  "17 is an odd number"
"100"  ->  "100 is an even number"
```

**الحل:**

```js
let num = Number(prompt("Enter a number:"));
if (num % 2 === 0) {
  console.log(num + " is an even number");
} else {
  console.log(num + " is an odd number");
}
```

**الشرح:** المعامل % (باقي القسمة) بيرجّع الباقي. لو باقي القسمة على 2 بيساوي 0 يبقى الرقم زوجي، غير كده فردي. استخدمنا if / else للاختيار بين حالتين، و=== للمقارنة الصارمة.

**المفاهيم:** prompt()، Number()، modulus operator، if-else، string concatenation

---

## سؤال 4: Time of Day Greeting

**المطلوب:** Declare a variable `hour` and assign it a number between 0 and 23. Use an `if-else if-else` statement to log "Good morning!" (0-11), "Good afternoon!" (12-17), or "Good evening!" (18-23)

**أمثلة:**

```
hour = 14  ->  Good afternoon!
hour = 8  ->  Good morning!
hour = 20  ->  Good evening!
```

**الحل:**

```js
let hour = Number(prompt("Enter the hour (0-23):"));
if (hour <= 11) {
  console.log("Good morning!");
} else if (hour <= 17) {
  console.log("Good afternoon!");
} else {
  console.log("Good evening!");
}
```

**الشرح:** if / else if / else بتفحص الشروط بالترتيب وأول شرط يتحقق هو اللي بيتنفذ. لو الساعة من 0 لـ 11 صباح، لو مش كده بنفحص هل هي لحد 17 (يعني من 12 لـ 17) عصر، وأي حاجة غير كده (18 لـ 23) مساء. مش محتاجين نكتب الحد الأدنى في كل شرط لأن اللي قبله اتفحص خلاص.

**المفاهيم:** variables، if-else statements، comparison operators، console.log()

---

## سؤال 5: Average Score Calculator

**المطلوب:** Ask for three subject scores, calculate average and display pass/fail status (pass >= 50)

**أمثلة:**

```
score1 = "60", score2 = "70", score3 = "55"  ->  "Average: 61.67, Status: Pass"
score1 = "40", score2 = "45", score3 = "35"  ->  "Average: 40.00, Status: Fail"
score1 = "80", score2 = "90", score3 = "85"  ->  "Average: 85.00, Status: Pass"
```

**الحل:**

```js
let score1 = Number(prompt("Enter score 1:"));
let score2 = Number(prompt("Enter score 2:"));
let score3 = Number(prompt("Enter score 3:"));
let average = (score1 + score2 + score3) / 3;
let status;
if (average >= 50) {
  status = "Pass";
} else {
  status = "Fail";
}
console.log("Average: " + average.toFixed(2) + ", Status: " + status);
```

**الشرح:** لازم نحوّل كل درجة لرقم بـ Number() وإلا + هتدمجهم كنصوص ("60"+"70" = "6070"). المتوسط = المجموع / 3. لو المتوسط >= 50 النتيجة Pass وإلا Fail. toFixed(2) بتخلي المتوسط دايمًا برقمين عشريين (مثلًا 85.00).

**المفاهيم:** prompt()، Number()، arithmetic operators، comparison، if statement

---

## سؤال 6: Simple Calculator

**المطلوب:** Get two numbers and an operator (+,-,*,/), perform calculation and display result

**أمثلة:**

```
num1 = "10", num2 = "5", operator = "+"  ->  "10 + 5 = 15"
num1 = "20", num2 = "4", operator = "/"  ->  "20 / 4 = 5"
num1 = "7", num2 = "3", operator = "*"  ->  "7 * 3 = 21"
```

**الحل:**

```js
let num1 = Number(prompt("Enter the first number:"));
let num2 = Number(prompt("Enter the second number:"));
let operator = prompt("Enter an operator (+, -, *, /):");
let result;
switch (operator) {
  case "+":
    result = num1 + num2;
    break;
  case "-":
    result = num1 - num2;
    break;
  case "*":
    result = num1 * num2;
    break;
  case "/":
    result = num1 / num2;
    break;
  default:
    result = "Invalid operator";
}
console.log(num1 + " " + operator + " " + num2 + " = " + result);
```

**الشرح:** switch بتقارن قيمة operator بكل case. كل case بيخلص بـ break عشان التنفيذ ما يكملش للحالة اللي بعدها. default بتتنفذ لو مفيش تطابق. الناتج بيتطبع بالصيغة المطلوبة.

**المفاهيم:** prompt()، Number()، switch statement، arithmetic operators، string formatting

---

## سؤال 7: Multiplication Table

**المطلوب:** Get a number, print its multiplication table from 1 to 10 with formatting

**أمثلة:**

```
num = "7"  ->  "7 x 1 = 7\n7 x 2 = 14\n...\n7 x 10 = 70"
num = "5"  ->  "5 x 1 = 5\n5 x 2 = 10\n...\n5 x 10 = 50"
num = "3"  ->  "3 x 1 = 3\n3 x 2 = 6\n...\n3 x 10 = 30"
```

**الحل:**

```js
let num = Number(prompt("Enter a number:"));
let table = "";
for (let i = 1; i <= 10; i++) {
  table += num + " x " + i + " = " + (num * i);
  if (i < 10) {
    table += "\n";
  }
}
console.log(table);
```

**الشرح:** حلقة for من 1 لـ 10. في كل لفة بنضيف سطر على النص table باستخدام += . "\n" هي سطر جديد، وحطيناها بين الأسطر بس (مش بعد آخر سطر) عشان ما يبقاش في سطر فاضي في الآخر. الأقواس حوالين (num * i) مهمة عشان الضرب يتحسب قبل الدمج.

**المفاهيم:** prompt()، Number()، for loop، arithmetic operators، string formatting

---

## سؤال 8: Even Numbers Printer

**المطلوب:** Use a `for` loop to print even numbers from 2 to 10

**أمثلة:**

```
None  ->  246810
```

**الحل:**

```js
let output = "";
for (let i = 2; i <= 10; i += 2) {
  output += i;
}
console.log(output);
```

**الشرح:** الحلقة بتبدأ من 2 وبتزود 2 في كل مرة (i += 2) لحد 10 فتطلع الأرقام الزوجية. السؤال عايز الناتج 246810 ملزوق في سطر واحد، فبنجمع الأرقام في نص output (نص فاضي + رقم = نص) ونطبعه مرة واحدة بعد الحلقة.

**المفاهيم:** for loop، arithmetic operators، console.log()

---

## سؤال 9: Factorial Calculator

**المطلوب:** Use a `for` loop to calculate the factorial of 5 (5*4*3*2*1). Log the final result, not the intermediate steps

**أمثلة:**

```
N/A  ->  120
```

**الحل:**

```js
let factorial = 1;
for (let i = 5; i >= 1; i--) {
  factorial *= i;
}
console.log(factorial);
```

**الشرح:** المضروب 5! = 5*4*3*2*1. بنبدأ المتغير بـ 1 (العنصر المحايد للضرب) وبنضرب فيه كل رقم من 5 نازل لـ 1. بنطبع النتيجة النهائية بس بره الحلقة = 120.

**المفاهيم:** for loop، variables، arithmetic operators، accumulator pattern

---

## سؤال 10: Smallest Integer Finder

**المطلوب:** Use a `while` loop to find the smallest integer `n` such that `n * n` is greater than 50. Log `n`

**أمثلة:**

```
None  ->  8
```

**الحل:**

```js
let n = 1;
while (n * n <= 50) {
  n++;
}
console.log(n);
```

**الشرح:** while بتكرر طول ما الشرط صحيح. بنزود n طول ما n*n لسه أقل من أو يساوي 50. أول ما n*n تبقى أكبر من 50 الحلقة بتقف و n هي أصغر رقم يحقق ده. 7*7=49 (لسه)، 8*8=64 (وقفنا) فالناتج 8.

**المفاهيم:** while loop، arithmetic operators، comparison operators، increment

---

## سؤال 11: Value Swapper

**المطلوب:** Get two numbers from user, swap their values without using a third variable, display them after swapping

**أمثلة:**

```
num1 = "5", num2 = "10"  ->  "After Swapping: num1=10, num2=5"
num1 = "15", num2 = "25"  ->  "After Swapping: num1=25, num2=15"
num1 = "7", num2 = "3"  ->  "After Swapping: num1=3, num2=7"
```

**الحل:**

```js
let num1 = Number(prompt("Enter the first number:"));
let num2 = Number(prompt("Enter the second number:"));
num1 = num1 + num2;
num2 = num1 - num2;
num1 = num1 - num2;
console.log("After Swapping: num1=" + num1 + ", num2=" + num2);
```

**الشرح:** تبديل من غير متغير تالت بالجمع والطرح. مثال 5 و 10: num1 = 15. num2 = 15-10 = 5 (القيمة القديمة لـ num1). num1 = 15-5 = 10 (القيمة القديمة لـ num2). كده اتبدلوا. لازم Number() وإلا + هتدمج نصوص.

**المفاهيم:** prompt()، Number()، arithmetic operators، console.log()، variable reassignment

---

## سؤال 12: Movie Access Checker

**المطلوب:** Get user age and ticket status, determine if can enter movie (age >= 18 OR hasTicket)

**أمثلة:**

```
age = "16", hasTicket = "yes"  ->  "Access granted: true"
age = "20", hasTicket = "no"  ->  "Access granted: true"
age = "15", hasTicket = "no"  ->  "Access granted: false"
```

**الحل:**

```js
let age = Number(prompt("Enter your age:"));
let hasTicket = prompt("Do you have a ticket? (yes/no):");
let access = age >= 18 || hasTicket === "yes";
console.log("Access granted: " + access);
```

**الشرح:** المعامل المنطقي || (OR) بيرجّع true لو واحد من الشرطين على الأقل صحيح. الشرط الأول السن >= 18 والتاني إن التذكرة "yes". النتيجة قيمة boolean (true/false) وبتتحول لنص لما ندمجها.

**المفاهيم:** prompt()، Number()، Boolean()، logical operators (||)، comparison، if statement

---

## سؤال 13: Largest Number Finder

**المطلوب:** Get three numbers, find and display the largest using nested if statements

**أمثلة:**

```
a = "45", b = "67", c = "23"  ->  "Largest number is: 67"
a = "100", b = "50", c = "75"  ->  "Largest number is: 100"
a = "12", b = "30", c = "85"  ->  "Largest number is: 85"
```

**الحل:**

```js
let a = Number(prompt("Enter the first number:"));
let b = Number(prompt("Enter the second number:"));
let c = Number(prompt("Enter the third number:"));
let largest;
if (a >= b) {
  if (a >= c) {
    largest = a;
  } else {
    largest = c;
  }
} else {
  if (b >= c) {
    largest = b;
  } else {
    largest = c;
  }
}
console.log("Largest number is: " + largest);
```

**الشرح:** السؤال طالب nested if (if جوه if). نقارن a مع b الأول، والأكبر فيهم نقارنه مع c. استخدمنا >= عشان لو في رقمين متساويين (20 و 20 و 15) الحل يشتغل صح.

**المفاهيم:** prompt()، Number()، comparison operators، nested if-else statements

---

## سؤال 14: Salary Calculator

**المطلوب:** Ask for hours worked and hourly rate, calculate salary with overtime (>40 hrs = 1.5x rate)

**أمثلة:**

```
hours = "45", rate = "20"  ->  "Regular: $800, Overtime: $150, Total: $950"
hours = "35", rate = "15"  ->  "Regular: $525, Overtime: $0, Total: $525"
hours = "50", rate = "25"  ->  "Regular: $1000, Overtime: $375, Total: $1375"
```

**الحل:**

```js
let hours = Number(prompt("Enter hours worked:"));
let rate = Number(prompt("Enter hourly rate:"));
let regular;
let overtime;
if (hours > 40) {
  regular = 40 * rate;
  overtime = (hours - 40) * rate * 1.5;
} else {
  regular = hours * rate;
  overtime = 0;
}
let total = regular + overtime;
console.log("Regular: $" + regular + ", Overtime: $" + overtime + ", Total: $" + total);
```

**الشرح:** أول 40 ساعة بسعر عادي. أي ساعة فوق الـ 40 بتتحسب بـ 1.5 ضعف السعر. مثال 45 ساعة و 20 للساعة: العادي 800 والإضافي 5*20*1.5 = 150 فالإجمالي 950. لو الساعات 40 أو أقل الإضافي = 0.

**المفاهيم:** prompt()، Number()، if-else، arithmetic operators، multiple calculations

---

## سؤال 15: BMI Calculator

**المطلوب:** BMI Calculator: get weight(kg) and height(m), calculate BMI, categorize. Categories: Underweight(<18.5), Normal(18.5-24.9), Overweight(25-29.9), Obese(30+)

**أمثلة:**

```
weight = "70", height = "1.75"  ->  "BMI: 22.86 - Normal weight"
weight = "90", height = "1.80"  ->  "BMI: 27.78 - Overweight"
weight = "55", height = "1.70"  ->  "BMI: 19.03 - Normal weight"
```

**الحل:**

```js
let weight = Number(prompt("Enter weight (kg):"));
let height = Number(prompt("Enter height (m):"));
let bmi = weight / (height * height);
let category;
if (bmi < 18.5) {
  category = "Underweight";
} else if (bmi < 25) {
  category = "Normal weight";
} else if (bmi < 30) {
  category = "Overweight";
} else {
  category = "Obese";
}
console.log("BMI: " + bmi.toFixed(2) + " - " + category);
```

**الشرح:** BMI = الوزن / (الطول × الطول). التصنيف بـ if / else if: أقل من 18.5 Underweight، لحد 24.9 Normal weight، لحد 29.9 Overweight، و30 فأكتر Obese. كتبنا < 25 بدل <= 24.9 عشان ما نضيعش قيم زي 24.95. والرقم بيتطبع برقمين عشريين بـ toFixed(2).

**المفاهيم:** prompt()، Number()، division، arithmetic، if-else ladder، formatting

---

## سؤال 16: Shopping Cart Total

**المطلوب:** Get purchase amount, calculate tax (10%), discount if > $100 (5% off), final price

**أمثلة:**

```
amount = "120"  ->  "Subtotal: $120, Tax: $12, Discount: $6, Final: $126"
amount = "80"  ->  "Subtotal: $80, Tax: $8, Discount: $0, Final: $88"
amount = "200"  ->  "Subtotal: $200, Tax: $20, Discount: $10, Final: $210"
```

**الحل:**

```js
let amount = Number(prompt("Enter the purchase amount:"));
let tax = amount * 0.10;
let discount = 0;
if (amount > 100) {
  discount = amount * 0.05;
}
let final = amount + tax - discount;
console.log("Subtotal: $" + amount + ", Tax: $" + tax + ", Discount: $" + discount + ", Final: $" + final);
```

**الشرح:** الضريبة 10% دايمًا. الخصم 5% بس لو المبلغ أكبر من 100 (لاحظي: 100 بالظبط مفيش خصم). السعر النهائي = المبلغ + الضريبة - الخصم. مثال 120: ضريبة 12، خصم 6، النهائي 126.

**المفاهيم:** prompt()، Number()، arithmetic، if statement، multiple calculations

---

## سؤال 17: ATM Simulator

**المطلوب:** Create a simple ATM: get operation (1:Balance, 2:Withdraw, 3:Deposit) and amount, process it

**أمثلة:**

```
operation = "2", amount = "100", currentBalance = "500"  ->  "Withdrew $100. New balance: $400"
operation = "3", amount = "200", currentBalance = "500"  ->  "Deposited $200. New balance: $700"
operation = "1", currentBalance = "500"  ->  "Your balance is: $500"
```

**الحل:**

```js
let operation = prompt("Choose operation (1: Balance, 2: Withdraw, 3: Deposit):");
let amount;
if (operation !== "1") {
  amount = Number(prompt("Enter the amount:"));
}
let balance = Number(prompt("Enter your current balance:"));
if (operation === "1") {
  console.log("Your balance is: $" + balance);
} else if (operation === "2") {
  balance -= amount;
  console.log("Withdrew $" + amount + ". New balance: $" + balance);
} else if (operation === "3") {
  balance += amount;
  console.log("Deposited $" + amount + ". New balance: $" + balance);
}
```

**الشرح:** ترتيب الإدخال حسب أمثلة المنصة: العملية، وبعدها المبلغ (إلا لو العملية 1 لأن عرض الرصيد مش محتاج مبلغ)، وبعدها الرصيد الحالي. بعد كده if / else if بيختار العملية: 1 نعرض الرصيد، 2 نطرح المبلغ (سحب)، 3 نجمع المبلغ (إيداع).

**المفاهيم:** prompt()، Number()، switch statement، arithmetic operators، variables

---

## سؤال 18: FizzBuzz

**المطلوب:** Print numbers 1-100, but for multiples of 3 print 'Fizz', for 5 print 'Buzz', for both print 'FizzBuzz'

**أمثلة:**

```
N/A  ->  1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz ...
```

**الحل:**

```js
let result = [];
for (let i = 1; i <= 100; i++) {
  if (i % 15 === 0) {
    result.push("FizzBuzz");
  } else if (i % 3 === 0) {
    result.push("Fizz");
  } else if (i % 5 === 0) {
    result.push("Buzz");
  } else {
    result.push(i);
  }
}
console.log(result.join(" "));
```

**الشرح:** مشهورة جدًا في المقابلات. لازم نفحص الأول المضاعف المشترك (15 = 3×5) وإلا هيتطبع Fizz بس. بعدين 3 ثم 5 ثم الرقم نفسه. حطينا النتائج في array ودمجناها بمسافة بـ join(" ") عشان تظهر في سطر واحد زي المطلوب.

**المفاهيم:** for loop، modulus operator، if-else statements، string concatenation، console.log()

---

## سؤال 19: Star Pattern Printer

**المطلوب:** The Left Triangular Star Pattern involves printing a series of stars in a left-aligned triangular shape. As you progress through the pattern, the number of stars per line increases incrementally, forming a triangular structure.

**أمثلة:**

```
rows = "5"  ->  *
**
***
****
*****
rows = "3"  ->  *
**
***
rows = "4"  ->  *
**
***
****
```

**الحل:**

```js
let rows = Number(prompt("Enter the number of rows:"));
let pattern = "";
for (let i = 1; i <= rows; i++) {
  let line = "";
  for (let j = 1; j <= i; j++) {
    line += "*";
  }
  pattern += line;
  if (i < rows) {
    pattern += "\n";
  }
}
console.log(pattern);
```

**الشرح:** حلقتين nested loops: الخارجية على الصفوف (i)، والداخلية بتضيف نجوم بعدد رقم الصف (صف 3 = ***). بنجمع الأسطر في نص واحد بفاصل سطر جديد "\n" ونطبعه مرة واحدة.

**المفاهيم:** prompt()، Number()، nested for loops، string concatenation، pattern logic

---

## سؤال 20: Right Triangle Pattern Printer

**المطلوب:** The Right Triangular Star Pattern involves printing a series of stars in a triangular shape, with each line having an incrementally increasing number of stars from left to right. This pattern is an excellent opportunity to practice loops and string concatenation in JavaScript.

**أمثلة:**

```
rows = "5"  ->  *
   **
  ***
 ****
*****
rows = "3"  ->  *
 **
***
rows = "7"  ->  *
     **
    ***
   ****
  *****
 ******
*******
```

**الحل:**

```js
let rows = Number(prompt("Enter the number of rows:"));
let pattern = "";
for (let i = 1; i <= rows; i++) {
  let line = "";
  for (let s = 1; s <= rows - i; s++) {
    line += " ";
  }
  for (let j = 1; j <= i; j++) {
    line += "*";
  }
  pattern += line;
  if (i < rows) {
    pattern += "\n";
  }
}
console.log(pattern);
```

**الشرح:** زي السؤال 19 بس النجوم لازم تتراص ناحية اليمين، فقبل النجوم بنضيف مسافات بعدد (rows - i). صف 1 من 5: 4 مسافات و نجمة. حلقة للمسافات وحلقة للنجوم جوه كل صف.

**المفاهيم:** prompt()، Number()، for loops، string concatenation، pattern logic

---
