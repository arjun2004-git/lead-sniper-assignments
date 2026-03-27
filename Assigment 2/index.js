require('dotenv').config();
const fs = require('fs');
const axios = require('axios');

const API_KEY = process.env.API_KEY;


let orders = JSON.parse(fs.readFileSync('orders.json', 'utf-8'));


const DELAY_WEATHER = ["Rain", "Snow", "Extreme"];


function generateApology(customer, city, weather) {
    return `Hi ${customer}, your order to ${city} is delayed due to ${weather}. We appreciate your patience!`;
}


async function fetchWeather(order) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${order.city}&appid=${API_KEY}`;
        const res = await axios.get(url);

        const weatherMain = res.data.weather[0].main;

        
        order.timestamp = new Date().toLocaleString();

        
        if (DELAY_WEATHER.includes(weatherMain)) {
            order.status = "Delayed";
            order.message = generateApology(order.customer, order.city, weatherMain);
        } else {
            order.status = "Processed";
        }

        console.log(`✅ ${order.city} → ${weatherMain}`);

    } catch (error) {
        console.log(`❌ Error for city: ${order.city}`);
        order.status = "Failed";
        order.timestamp = new Date().toLocaleString();
    }
}


async function processOrders() {
    console.log("🚀 Processing Orders in Parallel...\n");

    await Promise.all(orders.map(order => fetchWeather(order)));

    fs.writeFileSync('orders.json', JSON.stringify(orders, null, 2));

    console.log("\n💾 Orders updated successfully!");
}

processOrders();
