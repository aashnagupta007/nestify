//initialisation of data
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const initData = require("./data.js");

main()
    .then(()=> {
        console.log("connected to mongo");
    })
    .catch((err)=>{
        console.log(err);
    });

async function main(){
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
};

const initDB = async ()=> {
    await Listing.deleteMany({}); //delete all pre-existing data from db

    //Adding owner
    initData.data = initData.data.map((obj)=> ({ ...obj, owner: "6a0989186969b1f9157c5140"}));

    await Listing.insertMany(initData.data); //initData.data (object.key) -> array of objects (value)
    console.log("Data initialised");
};

initDB();