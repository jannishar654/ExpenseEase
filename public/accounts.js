let form_1 = document.querySelector('#form_1');
let balance = document.querySelector('#Balance');
let Expanse = document.querySelector('#Expanse');
let balanceInputBox = document.querySelector('#balanceInputBox');
// let balanceValue = initialBalanceFromServer;
let initialBalanceText = balance.innerText.replace(/\D/g, '');
let balanceValue = Number(initialBalanceText) || 0;

// 👇🏻 New added line to correctly initialize expense
let initialExpenseText = Expanse.innerText.replace(/\D/g, '');
let expanse = Number(initialExpenseText) || 0;


let form_2 = document.querySelector('#form_2');
let expanseName = document.querySelector('#ExpanseType');
let price = document.querySelector('#price');
let box = document.querySelector("#ExpanseDetails");

function updateBalanceDisplay() {
    balance.innerText = `Balance: ${balanceValue} INR`;
}

function updateExpenseDisplay() {
    Expanse.innerText = `Total Expense: ${expanse} INR`;
}

form_1.addEventListener('submit', (event) => {
    event.preventDefault();
    balanceValue += Number(balanceInputBox.value);
    updateBalanceDisplay();
    balanceInputBox.value = "";
});

form_2.addEventListener("submit", (event) => {
    event.preventDefault();

    let div = document.createElement('div');
    let h3 = document.createElement('h3');
    let p1 = document.createElement('p');
    let p2 = document.createElement('p');
    let doneBtn = document.createElement('button');
    
    //let dlt = document.createElement('button');
    let hr = document.createElement('hr');

    div.classList.add('expanseRow');
    h3.classList.add('expanseName');
    p1.classList.add('expanseDate'); // 🛠 Added class for Date
    p2.classList.add('expanseAmount');

    h3.innerText = expanseName.value;
    let amount = Number(price.value);
    p2.innerText = `${amount} INR`;

    const now = new Date();
    const formattedDateTime = now.toLocaleDateString() + " " + now.toLocaleTimeString();
    p1.innerText = formattedDateTime;
    doneBtn.innerText = "Id: " + (Math.floor(Math.random() * 899) + 100);
    //dltButton.innerText = "Delete";

    div.innerHTML = `
  <span class="expanseName">${expanseName.value}</span>
  <span class="expanseDate">${formattedDateTime}</span>
  
  <span class="expanseAmount">${amount} INR</span>
  <button class="dltbtn">Delete</button>
`;

const dltButton = div.querySelector('.dltbtn');


    box.append(div, hr);

    expanse += amount;
    balanceValue -= amount;

    if (balanceValue < 0) {
        alert("You ran out of your limit!");
    }

    updateExpenseDisplay();
    updateBalanceDisplay();
    expanseName.value = "";
    price.value = "";
    //const dltButton = div.querySelector('.dltbtn');
    dltButton.addEventListener("click", () => {
        expanse -= amount;
        balanceValue += amount;
        updateExpenseDisplay();
        updateBalanceDisplay();
        div.remove();
        hr.remove();
    });
});

// ✅ Submit data to backend
async function submitAccountData() {
    const balanceNum = balanceValue;
    const expenseRows = document.querySelectorAll('.expanseRow');

    const transactions = Array.from(expenseRows).map(row => ({
        description: row.querySelector('.expanseName')?.innerText || "",
        amount: row.querySelector('.expanseAmount')?.innerText.replace(/\D/g, '') || "",
        date: row.querySelector('.expanseDate')?.innerText || ""
    }));
    
    const data = {
        balance: balanceNum,
        transactions: transactions
    };

    try {
        const response = await fetch('/accounts/save-account', {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        alert(result.message || "Account data saved!");
    } catch (error) {
        console.error("Error saving account data:", error);
        alert("Failed to save account data.");
    }
}
