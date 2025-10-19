import express, { response } from "express";
import axios from "axios";
import 'dotenv/config'

const app = express();
const port = 3000;
const API_URL = "https://secrets-api.appbrewery.com/";

//Fill in your values for the 3 types of auth.


app.get("/", (req, res) => {
  res.render("index.ejs", { content: "API Response." });
});

app.get("/noAuth", (req, res) => {
  
  //Hint: make sure you use JSON.stringify to turn the JS object from axios into a string.
  //The data you get back should be sent to the ejs file as "content"
  //1. option with async - 
  //const response = await axios.get("https://secrets-api.appbrewery.com/random")
  //const content = JSON.stringify(response)
  //res.render("index.ejs",{content:content}) or
  // 2. option use .then
  axios.get("https://secrets-api.appbrewery.com/random")
            .then(response=>{
                  console.log(response.headers['ratelimit-remaining'])
                  const result = JSON.stringify(response.data)
                  res.render("index.ejs",{content:result})
                      })
            .catch(function(error){
                  console.error("Failed to make request:", error.message)
                  res.render("index.ejs", {content: error.message})});                    
  });

app.get("/basicAuth", async(req, res) => {
  
  //Specify that you only want the secrets from page 2
  try {
    const response = await axios.get(
      "https://secrets-api.appbrewery.com/all?page=2",
      {
        auth: {
          username: process.env.Username,
          password: process.env.Password,
        },
      }
    );
    const content = JSON.stringify(response.data);
    //const content1 =  response.data
    //console.log(typeof(content1))
    console.log(content)
    res.render("index.ejs", { content: content });
  } catch (error) {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      const status = error.response.status     
      console.log(status)
      res.render("index.ejs", {content:error.response.data});
    } else if (error.request) {
      // The request was made but no response was received
      // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
      // http.ClientRequest in node.js
      console.log(error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.log('Error', error.message);
    }
  }

});

app.get("/apiKey", async(req, res) => {
  
  //Filter for all secrets with an embarassment score of 5 or greater
  try{
    const response = await axios.get("https://secrets-api.appbrewery.com/filter", {
      //HINT: You need to provide a query parameter of apiKey in the request.
      params: {
        score: 5,
        apiKey: process.env.APIKey
      }
  });
  const content = JSON.stringify(response.data)
  res.render("index.ejs", {content:content})
  } catch(error){
      console.log("error");
      res.render("index.ejs", {content:error.message})
  }

})
app.get("/bearerToken", async(req, res) => {

  //HINT: This is how you can use axios to do bearer token auth:
  // https://stackoverflow.com/a/52645402
  /*
  axios.get(URL, {
    headers: { 
      Authorization: `Bearer <YOUR TOKEN HERE>` 
    },
  });
  */
  try{
    const response = await axios.get(`${API_URL}secrets/42`, {
      headers: {
        Authorization: `Bearer ${process.env.BearerToken}`
      }
  });
  const content = JSON.stringify(response.data)
  res.render("index.ejs", {content:content})
  } catch(error){
      console.log("error");
      res.render("index.ejs", {content:error.message})
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
