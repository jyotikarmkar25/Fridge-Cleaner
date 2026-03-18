let inventory = JSON.parse(localStorage.getItem('fridgeInventory')) || [];

function saveToStorage(){
    localStorage.setItem('fridgeInventory', JSON.stringify(inventory));
}

function renderItems(){
    const list = document.getElementById("itemList");
    list.innerHTML = "";

    if(inventory.length === 0){
        list.innerHTML = `<div class="empty-state">Your fridge is empty. Time for groceries?</div>`;
        return;
    }

    inventory.forEach((item,index) => {
        const li = document.createElement("li");
        const status = getItemStatus(item.expiryDate);

        if(item.saved) li.classList.add('status-saved');
        else li.classList.add(`status-${status}`);

        li.innerHTML = `
        <div class="food-info">
            <span class="food-name">${item.name}</span>
            <span class="expiry-tag">
                ${item.saved ? '✅ saved for later' : getStatusText(status, item.expiryDate)}
            </span>
        </div>

        <div class="actions">
            ${!item.saved ? `<button class="btn-keep" onclick="keepItem(${index})">Keep</button>` : ''}
            <button class="btn-sacrifice" onclick="sacrificeItem(${index})">Sacrifice</button>
        </div>
        `;

        list.appendChild(li);
    });
}

function getItemStatus(expiryDate){
    if(!expiryDate) return 'fresh';

    const today = new Date();
    const expiry = new Date(expiryDate);

    const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if(diffDays < 0) return 'expired';
    if(diffDays <= 2) return 'warning';
    return 'fresh';
}

function getStatusText(status, expiryDate) {
    if (!expiryDate) return "No expiry set";

    const date = new Date(expiryDate).toLocaleDateString();

    if (status === 'expired') return `Expired on ${date}`;
    if (status === 'warning') return `Expires soon: ${date}`;
    return `Fresh until ${date}`;
}

function addItem() {
    const nameInput = document.getElementById("itemInput");
    const expiryInput = document.getElementById("expiryInput");

    if(nameInput.value.trim() === ""){
        alert("Please enter what's in the fridge!");
        return;
    }

    const newItem = {
        name: nameInput.value.trim(),
        expiryDate: expiryInput.value,
        saved: false,
        addedAt: new Date().toISOString()
    };

    inventory.push(newItem);
    saveToStorage();
    renderItems();

    nameInput.value = "";
    expiryInput.value ="";
}

function keepItem(index){
    inventory[index].saved = true;
    saveToStorage();
    renderItems();
}

function sacrificeItem(index){
    const sound = document.getElementById("sacrificeSound");

    if(sound){
        sound.currentTime = 0;
        sound.play().catch(e => console.log("Audio play blocked"));
    }

    const items = document.querySelectorAll('#itemList li');

    items[index].style.transform = 'scale(0.9) rotate(2deg)';
    items[index].style.opacity = '0.5';

    setTimeout(() => {
        inventory.splice(index, 1);
        saveToStorage();
        renderItems();
    }, 1500);
}

// Initial render
renderItems();