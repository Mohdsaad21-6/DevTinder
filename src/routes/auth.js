const express = require("express");
const authRouter = express.Router();
const { validateSignupData } = require("../utils/validation");
const User = require("../models/user");
const bcrypt = require("bcrypt");

authRouter.post("/signup", async (req, res) => {
  try {
    validateSignupData(req);

    const { firstName, lastName, age, about, skills, emailId, password } =
      req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User({
      firstName,
      lastName,
      emailId,
      password: passwordHash,
      age,
      about,
      skills,
    });

    const saveUser = await user.save();

    const token=await saveUser.getJWT();

    // res.cookie("token",token,{
    //   expires:new Date(Date.now()+3600000),
    // })
    res.cookie("token", token, {
  expires: new Date(Date.now() + 8 * 3600000),
  httpOnly: true,
  secure: true,       // HTTPS (Render + Vercel) ke liye zaroori
  sameSite: "none",   // Cross-domain cookie allow karne ke liye zaroori
});



    res.json({ message: "USER ADDED SUCCESSFULLY", data: saveUser });
  } catch (err) {
    console.error("ERROR:" + err.message);
    res.sendStatus(400);
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { emailId, password } = req.body;
    const user = await User.findOne({ emailId: emailId });
    if (!user) {
      // throw new Error("Invalid Emails or Password");
      return res.status(400).send("Invalid Email or Password");
    }
    const isPasswordValid = await user.validatePassword(password);
    if (isPasswordValid) {
      const token = await user.getJWT();

      // res.cookie("token", token, {
      //   expires: new Date(Date.now() + 900000),
      //   httpOnly: true,
      // });
      res.cookie("token", token, {
  expires: new Date(Date.now() + 8 * 3600000),
  httpOnly: true,
  secure: true,       // HTTPS (Render + Vercel) ke liye zaroori
  sameSite: "none",   // Cross-domain cookie allow karne ke liye zaroori
});

      res.send(user);
    } else {
      // throw new Error("Invalid credentials");
      return res.status(400).send("Invalid Email or Password");
    }
  } catch (err) {
    res.status(400).send("ERROR : " + err.message);
  }
});

// authRouter.post("/logout", (req, res) => {
//   res.cookie("token", null, { expires: new Date(Date.now()) });
//   res.send("logout successfully");
// });
authRouter.post("/logout", (req, res) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });
  res.send("logout successfully");
});

module.exports = authRouter;
