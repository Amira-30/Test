// Route Academy - Assignment 7: JS Challenges (20 questions)
// Run one question in Node:  node solutions.js 5
// then type the inputs one per line (the same order the platform asks for them).
// On the platform, paste only the code inside the function you want (without the function line).

if (typeof prompt === "undefined") {
  const lines = require("fs").readFileSync(0, "utf8").split(/\r?\n/);
  let idx = 0;
  globalThis.prompt = () => lines[idx++];
}

// ---------------------------------------------
// Question 1: Personalized Greeting
// Ask user for their name and age, then display a personalized message using console.log()
// ---------------------------------------------
function q1() {
  let name = prompt("Enter your name:");
  let age = Number(prompt("Enter your age:"));
  let birthYear = new Date().getFullYear() - age;
  console.log("Hello " + name + "! You are " + age + " years old and you were born around " + birthYear);
}

// ---------------------------------------------
// Question 2: Currency Converter
// Currency converter: get amount in EGP, convert to USD, EUR, GBP. USD=47.22, EUR=54.35, GBP=61.95
// ---------------------------------------------
function q2() {
  let egp = Number(prompt("Enter the amount in EGP:"));
  let usd = (egp / 47.22).toFixed(2);
  let eur = (egp / 54.35).toFixed(2);
  let gbp = (egp / 61.95).toFixed(2);
  console.log(`${egp} EGP = $${usd} USD, €${eur} EUR, £${gbp} GBP`);
}

// ---------------------------------------------
// Question 3: Even or Odd Checker
// Get a number from user, check if it's even or odd, display result
// ---------------------------------------------
function q3() {
  let num = Number(prompt("Enter a number:"));
  if (num % 2 === 0) {
    console.log(num + " is an even number");
  } else {
    console.log(num + " is an odd number");
  }
}

// ---------------------------------------------
// Question 4: Time of Day Greeting
// Declare a variable `hour` and assign it a number between 0 and 23. Use an `if-else if-else` statement to log "Good morning!" (0-11), "Good afternoon!" (12-17), or "Good evening!" (18-23)
// ---------------------------------------------
function q4() {
  let hour = Number(prompt("Enter the hour (0-23):"));
  if (hour <= 11) {
    console.log("Good morning!");
  } else if (hour <= 17) {
    console.log("Good afternoon!");
  } else {
    console.log("Good evening!");
  }
}

// ---------------------------------------------
// Question 5: Average Score Calculator
// Ask for three subject scores, calculate average and display pass/fail status (pass >= 50)
// ---------------------------------------------
function q5() {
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
}

// ---------------------------------------------
// Question 6: Simple Calculator
// Get two numbers and an operator (+,-,*,/), perform calculation and display result
// ---------------------------------------------
function q6() {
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
}

// ---------------------------------------------
// Question 7: Multiplication Table
// Get a number, print its multiplication table from 1 to 10 with formatting
// ---------------------------------------------
function q7() {
  let num = Number(prompt("Enter a number:"));
  let table = "";
  for (let i = 1; i <= 10; i++) {
    table += num + " x " + i + " = " + (num * i);
    if (i < 10) {
      table += "\n";
    }
  }
  console.log(table);
}

// ---------------------------------------------
// Question 8: Even Numbers Printer
// Use a `for` loop to print even numbers from 2 to 10
// ---------------------------------------------
function q8() {
  let output = "";
  for (let i = 2; i <= 10; i += 2) {
    output += i;
  }
  console.log(output);
}

// ---------------------------------------------
// Question 9: Factorial Calculator
// Use a `for` loop to calculate the factorial of 5 (5*4*3*2*1). Log the final result, not the intermediate steps
// ---------------------------------------------
function q9() {
  let factorial = 1;
  for (let i = 5; i >= 1; i--) {
    factorial *= i;
  }
  console.log(factorial);
}

// ---------------------------------------------
// Question 10: Smallest Integer Finder
// Use a `while` loop to find the smallest integer `n` such that `n * n` is greater than 50. Log `n`
// ---------------------------------------------
function q10() {
  let n = 1;
  while (n * n <= 50) {
    n++;
  }
  console.log(n);
}

// ---------------------------------------------
// Question 11: Value Swapper
// Get two numbers from user, swap their values without using a third variable, display them after swapping
// ---------------------------------------------
function q11() {
  let num1 = Number(prompt("Enter the first number:"));
  let num2 = Number(prompt("Enter the second number:"));
  num1 = num1 + num2;
  num2 = num1 - num2;
  num1 = num1 - num2;
  console.log("After Swapping: num1=" + num1 + ", num2=" + num2);
}

// ---------------------------------------------
// Question 12: Movie Access Checker
// Get user age and ticket status, determine if can enter movie (age >= 18 OR hasTicket)
// ---------------------------------------------
function q12() {
  let age = Number(prompt("Enter your age:"));
  let hasTicket = prompt("Do you have a ticket? (yes/no):");
  let access = age >= 18 || hasTicket === "yes";
  console.log("Access granted: " + access);
}

// ---------------------------------------------
// Question 13: Largest Number Finder
// Get three numbers, find and display the largest using nested if statements
// ---------------------------------------------
function q13() {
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
}

// ---------------------------------------------
// Question 14: Salary Calculator
// Ask for hours worked and hourly rate, calculate salary with overtime (>40 hrs = 1.5x rate)
// ---------------------------------------------
function q14() {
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
}

// ---------------------------------------------
// Question 15: BMI Calculator
// BMI Calculator: get weight(kg) and height(m), calculate BMI, categorize. Categories: Underweight(<18.5), Normal(18.5-24.9), Overweight(25-29.9), Obese(30+)
// ---------------------------------------------
function q15() {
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
}

// ---------------------------------------------
// Question 16: Shopping Cart Total
// Get purchase amount, calculate tax (10%), discount if > $100 (5% off), final price
// ---------------------------------------------
function q16() {
  let amount = Number(prompt("Enter the purchase amount:"));
  let tax = amount * 0.10;
  let discount = 0;
  if (amount > 100) {
    discount = amount * 0.05;
  }
  let final = amount + tax - discount;
  console.log("Subtotal: $" + amount + ", Tax: $" + tax + ", Discount: $" + discount + ", Final: $" + final);
}

// ---------------------------------------------
// Question 17: ATM Simulator
// Create a simple ATM: get operation (1:Balance, 2:Withdraw, 3:Deposit) and amount, process it
// ---------------------------------------------
function q17() {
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
}

// ---------------------------------------------
// Question 18: FizzBuzz
// Print numbers 1-100, but for multiples of 3 print 'Fizz', for 5 print 'Buzz', for both print 'FizzBuzz'
// ---------------------------------------------
function q18() {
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
}

// ---------------------------------------------
// Question 19: Star Pattern Printer
// The Left Triangular Star Pattern involves printing a series of stars in a left-aligned triangular shape. As you progress through the pattern, the number of stars per line increases incrementally, forming a triangular structure.
// ---------------------------------------------
function q19() {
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
}

// ---------------------------------------------
// Question 20: Right Triangle Pattern Printer
// The Right Triangular Star Pattern involves printing a series of stars in a triangular shape, with each line having an incrementally increasing number of stars from left to right. This pattern is an excellent opportunity to practice loops and string concatenation in JavaScript.
// ---------------------------------------------
function q20() {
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
}

const which = process.argv[2];
const all = [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18, q19, q20];
if (which) { all[Number(which) - 1](); }
else { console.log("Usage: node solutions.js <question number 1-20>"); }
