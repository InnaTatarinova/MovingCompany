const http = require("http");

const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());

// app.set("trust proxy", 1);
// app.use(
//   cors({
//     origin: [
//       "https://www.someusefullthings.com",
//       "https://someusefullthings.com",
//       "http://localhost:3000"
//     ],
//   })
// );

const fs = require("fs");
const path = require("path");

const bodyParser = require("body-parser");

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "/public")));

let rateLimit = require("express-rate-limit");
const { createDiffieHellmanGroup } = require("crypto");
let limiter = rateLimit({
  windowMs: 2 * 1000,
  max: 1,
});
app.use("/get_map_information", limiter);

//Get address from json file
app.post("/get_map_information", async function (req, res) {
  
  let keyword = req.body.keyword.toLowerCase();
  const file_content = fs.readFileSync(
    "./server/externalResources_server/dataForServer/addressList.json",
    "utf8"
  );
  const jsonArray = JSON.parse(file_content);
  const filtered = jsonArray.filter(item => {
    const numberMatch = item.NUMBER && item.NUMBER.toString().toLowerCase().includes(keyword);
    const streetMatch = item.STREET && item.STREET.toLowerCase().includes(keyword);
    const combinedMatch = (`${item.NUMBER || ""} ${item.STREET || ""}`).toLowerCase().includes(keyword);
    return numberMatch || streetMatch || combinedMatch;
  });

  res.send(filtered);
});

//Get price
app.post("/get_price", function (req, res) {
  const priceArray = [];
  const { var1, var2, var3 } = req.body;
  const result = calculateShortQuote(var1, var2, var3);
  priceArray.push(result);
  res.send(priceArray);
});

//Function for calculation price
function calculateShortQuote(truckSize, movers, hours) {
  let price = 0;
  const truckData = fs.readFileSync(
    "./server/externalResources_server/dataForServer/calculationDataTruckSize.json",
    "utf8"
  );
  const truckSizePrice = JSON.parse(truckData);
  for (let i = 0; i < truckSizePrice.length; i++) {
    if (truckSizePrice[i].quantity === truckSize) {
      price += truckSizePrice[i].price;
      break;
    }
  }

  const moverData = fs.readFileSync(
    "./server/externalResources_server/dataForServer/calculationDataMovers.json",
    "utf8"
  );
  const moverPrice = JSON.parse(moverData);
  for (let i = 0; i < moverPrice.length; i++) {
    if (moverPrice[i].quantity === movers) {
      price += moverPrice[i].perHour * hours;
      break;
    }
  }
  return price;
}

//Get message from ContactUsForm
const { MailtrapClient } = require("mailtrap");
const creds = require("./externalResources_server/config.js");

const client = new MailtrapClient({ endpoint: creds.USER, token: creds.PASS });

const sender = {
  email: creds.EMAIL_FROM,
  name: `From ${creds.COMPANY_NAME} website ContactForm`,
};
const recipients = [
  {
    email: creds.EMAIL_TO,
  },
];

app.post("/get_message_ContactUs", function (req, res) {
  let name = req.body.name;
  let phone = req.body.phone;
  let message = req.body.message;
  let content = `Name: ${name} \n Phone: ${phone} \n Message: ${message} `;
 

  client
    .send({
      from: sender,
      to: recipients,
      subject: "Contact Us form",
      text: content,
      category: "",
    })
    .then(
      (reply) => {
        console.log(reply);
        res.status(200);
        res.send(reply);
      },
      (error) => {
        console.log(error);
        res.status(500);
        res.send(error);
      }
    );
});

//Send online order form to email
app.post("/get_message_SendOrder", function (req, res) {
  let content = `Name: \b${req.body.name} \n Phone: ${req.body.phone} \n Email: ${req.body.email} \n Addition Info : ${req.body.adInfo}\n------------------------------\n\n\n Service Type: ${req.body.serviceType} \n From: ${req.body.from} \n To: ${req.body.to} \n Truck size: ${req.body.truckSize} \n Movers: ${req.body.movers} \n Hours: ${req.body.hours} \n Residence Type: ${req.body.residenceType} \n Bedroom Quantity: ${req.body.bedroomQuantity} \n Floor: ${req.body.floor} \n Price: ${req.body.price}`;
 
  client
    .send({
      from: sender,
      to: recipients,
      subject: "Online order",
      text: content,
      category: "",
    })
    .then(
      (reply) => {
        console.log(reply);
        res.status(200);
        res.send(reply);
      },
      (error) => {
        console.log(error);
        res.status(500);
        res.send(error);
      }
    );
});

//Get advise for Full Form
app.post("/get_advice", function (req, res) {
  const { var1, var2, var3, var4 } = req.body;
  let result = searchAdvices(var1, var2, var3, var4);

  res.send(result);
});
//Function search advice
function searchAdvices(residenceType, bedroomQuantity, serviceType, storage) {
 
  let result = [];
  const connectionsData = fs.readFileSync(
    "./server/externalResources_server/dataForServer/calculationDataConectionTruckSizeBedroom.json",
    "utf8"
  );
  const data = JSON.parse(connectionsData);
  for (let object of data) {
    if (object.name === residenceType) {
      for (let i of object.conection) {
        if (storage !== "") {
          if (i.bedroom === storage) {

            result.push(i.truckSize);
            result.push(i.movers);
            result.push(i.hours);
          }
        } else if (i.bedroom === bedroomQuantity) {
          result.push(i.truckSize);
          result.push(i.movers);
          result.push(i.hours);
        }
      }
    }
  }
 
  return result;
}

//Key and sertificates
const options = {
  key: fs.readFileSync("./server/externalResources_server/server.key"),
  cert: fs.readFileSync("./server/externalResources_server/server.cert"),
};

//Creation server
http.createServer(options, app).listen(8000, function (req, res) {
  console.log("Server working on 8000 port");
});

// app.listen(8000, () => {
//   console.log("Server working on 8000 port");
// });
