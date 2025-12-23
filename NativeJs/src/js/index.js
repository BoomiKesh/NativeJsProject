import Timer from "./Timer.js";

const ordersList = [];
const historyList = JSON.parse(localStorage.getItem('historyList')) || [];
const timers = new Timer();

const setOrderMaker = () => {
    const bodyContainer = document.querySelector('body');

    const formContainer = document.createElement('div');
    formContainer.className = 'order_form';

    const ordersContainer = document.createElement('div');
    ordersContainer.className = 'orders_list';

    const historyContainer = document.createElement('div');
    historyContainer.className = 'history_list';

    const showHistoryButton = document.createElement('button');
    showHistoryButton.textContent = "Показать скрытые заказы";
    showHistoryButton.addEventListener('click', () => {
        showHistory();
    });

    historyContainer.appendChild(showHistoryButton);

    bodyContainer.appendChild(formContainer);
    bodyContainer.appendChild(ordersContainer);
    bodyContainer.appendChild(historyContainer);


    setForm(formContainer);
    setOrders();
}

const setForm = (container) => {
    const formTitle = document.createElement('span');
    formTitle.textContent = 'Создание заказа';

    const orderNumber = document.createElement('input');
    orderNumber.type = 'number';
    orderNumber.placeholder = 'Номер заказа';

    const orderItems = document.createElement('textarea');
    orderItems.placeholder = 'Состав заказа';

    const timerSelect = document.createElement('select');
    const option15 = document.createElement('option');
    option15.value = 120;
    option15.textContent = "15 минут";

    const option10 = document.createElement('option');
    option10.value = 60;
    option10.textContent = "10 минут";

    const option30 = document.createElement('option');
    option30.value = 180;
    option30.textContent = "30 минут";

    const createButton = document.createElement('button');
    createButton.textContent = "Создать заказ";
    createButton.addEventListener('click', () => {
        createOrder(orderNumber.value, orderItems.value, timerSelect.value);
        clearForm(orderNumber, orderItems, timerSelect);
    });

    timerSelect.appendChild(option10);
    timerSelect.appendChild(option15);
    timerSelect.appendChild(option30);

    container.appendChild(formTitle);
    container.appendChild(orderNumber);
    container.appendChild(orderItems);
    container.appendChild(timerSelect);
    container.appendChild(createButton);
}

const setOrders = () => {
    const ordersContainer = document.querySelector('.orders_list');
    if (ordersContainer !== null) {
        ordersContainer.innerHTML = '';
        for (const order of ordersList) {

            const orderCard = document.createElement('div');
            orderCard.className = 'order_card';

            const orderTitle = document.createElement('span');
            orderTitle.className = 'order_card__Number';
            orderTitle.textContent = "Номер заказа: " + order.number;

            const orderItems = document.createElement('div');
            orderItems.className = 'order_card__items';
            orderItems.textContent = "Состав заказа: \n" + order.items;


            const orderTimer = document.createElement('div');
            orderTimer.className = 'order_card__timer';
            orderTimer.textContent = timers.formatTime(order.timer);
            if (!timers.timers.has(order.number)) {
                timers.createTimer(order.number, order.timer);
            }
            let isCompleted = false;
            timers.startTimer(order.number, (formattedTime, seconds) => {
                orderTimer.textContent = formattedTime;
                saveTime(order.number, seconds);
            },
                () => {
                    if (isCompleted) return;
                    isCompleted = true;
                    const orderObj = {
                        'number': order.number,
                        'items': order.items,
                        'status': "Просрочен",
                    }
                    addToHistory(orderObj);
                    removeOrder(order.number);
                    orderCard.remove();
                    timers.stopTimer(order.number);
                }
            );

            const orderButton = document.createElement('button');
            orderButton.className = 'order_button__finish';
            orderButton.textContent = "Завершить заказ";
            orderButton.addEventListener('click', () => {
                const orderObj = {
                    'number': order.number,
                    'items': order.items,
                    'status': "Выполнен"
                }
                addToHistory(orderObj);
                timers.stopTimer(order.number);
                removeOrder(order.number);
                orderCard.remove();
            });

            orderCard.appendChild(orderTitle);
            orderCard.appendChild(orderItems);
            orderCard.appendChild(orderTimer);
            orderCard.appendChild(orderButton);

            ordersContainer.appendChild(orderCard);
        }
    }
}
const createOrder = (number, items, timer) => {
    for (const order of ordersList) {
        timers.stopTimer(order.number);
    }
    const newOrder = {
        'number': number,
        'items': items,
        'timer': timer,
    }
    ordersList.push(newOrder);
    setOrders();
}

const clearForm = (numberContainer, itemsContainer, timerContainer) => {
    numberContainer.value = "";
    itemsContainer.value = "";
    timerContainer.value = 60;
}

const removeOrder = (number) => {
    for(let i= 0; i < ordersList.length; i++){
        if (ordersList[i].number === number) {
            ordersList.splice(i,1);
            break;
        }
    }
}

const saveTime = (number, seconds) => {
    for(let i= 0; i < ordersList.length; i++){
        if (ordersList[i].number === number) {
            ordersList[i].timer = seconds;
            break;
        }
    }
}

const addToHistory = (order) => {
    historyList.push(order);
    localStorage.setItem('historyList', JSON.stringify(historyList));
}

const showHistory = () => {
    const historyContainer = document.querySelector('.history_list');
    if (historyContainer !== null) {
        historyContainer.innerHTML = '';

        const hideHistoryButton = document.createElement('button');
        hideHistoryButton.textContent = "Убрать скрытые заказы";
        hideHistoryButton.addEventListener('click', () => {
            hideHistory();
        });

        const updateButton = document.createElement('button');
        updateButton.textContent = "Обновить скрытые заказы";
        updateButton.addEventListener('click', () => {
            showHistory();
        });

        historyContainer.appendChild(hideHistoryButton);
        historyContainer.appendChild(updateButton);

        for (const order of historyList) {
            const orderCard = document.createElement('div');
            orderCard.className = 'order_card';

            const orderTitle = document.createElement('span');
            orderTitle.className = 'order_card__Number';
            orderTitle.textContent = "Номер заказа: " + order.number;

            const orderItems = document.createElement('div');
            orderItems.className = 'order_card__items';
            orderItems.textContent = "Состав заказа: \n" + order.items;

            const orderStatus = document.createElement('div');
            orderStatus.className = 'order_card__status';
            orderStatus.textContent = "Статус заказа: \n" + order.status;

            orderCard.appendChild(orderTitle);
            orderCard.appendChild(orderItems);
            orderCard.appendChild(orderStatus);

            historyContainer.appendChild(orderCard);
        }
    }

}

const hideHistory = () => {
    const historyContainer = document.querySelector('.history_list');
    historyContainer.innerHTML = '';

    const showHistoryButton = document.createElement('button');
    showHistoryButton.textContent = "Показать скрытые заказы";
    showHistoryButton.addEventListener('click', () => {
        showHistory();
    });

    historyContainer.appendChild(showHistoryButton)
}
export default setOrderMaker;