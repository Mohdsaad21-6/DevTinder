const mongoose = require("mongoose");
const validator = require("validator");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      index: true, // This is an index field
      type: String,
      required: true,
      minLength: 4,
      maxLength: 50,
      validate(value) {
        if (!validator.isAlpha(value)) {
          throw new Error(" firstName should be only letter!!!" + value);
        }
      },
    },
    lastName: {
      type: String,
    },
    emailId: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate(value) {
        if (!validator.isEmail(value)) throw new Error("Invalid Email" + value);
      },
    },
    password: {
      type: String,
      required: true,
      validate(value) {
        if (!validator.isStrongPassword(value)) {
          throw new Error("Enter a strong password");
        }
      },
    },
    age: {
      type: Number,
      require: true,
      min: 18,
    },
    gender: {
      type: String,
      enum: {
        values: ["male", "female", "others"],
        message: `{VALUE} is not supported`,
      },
      // validate(value) {
      //   if (!["male", "female", "others"].includes(value)) {
      //     throw new Error("gender data is not valid");
      //   }
      // },
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    membershipType: {
      type: String,
    },
    photoUrl: {
      type: String,
      default:
        "https://th.bing.com/th/id/R.7b43e7e20d33dd7c296b7c2646689f0e?rik=aLPovtVm1NfLrQ&riu=http%3a%2f%2fassets.stickpng.com%2fthumbs%2f585e4bcdcb11b227491c3396.png&ehk=u8uV1Dd4PVCHzWCJmq%2bA3UxpQ44LLHTloDmqlwjfkog%3d&risl=&pid=ImgRaw&r=0",
      validate(value) {
        if (!validator.isURL(value)) {
          throw new Error("invalid photo url");
        }
      },
    },
    about: {
      type: String,
      default: "This is a about of the user",
    },
    skills: {
      type: [String],
    },
  },
  { timestamps: true }
);

//why we use function here instead of arrow function?
//because we want to use this keyword to refer to the user document


//helper methods 
// to generate JWT token and validate password for the  user

//schema level methods
//we can use arrow function but we can't use this keyword in arrow function
//so we use normal function here



userSchema.methods.getJWT = async function () {
  const user = this;
  const token = await jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  return token;
};
userSchema.methods.validatePassword = async function (passwordInputByUser) {
  const user = this;
  const passwordHash = user.password;
  const isPasswordValid = await bcrypt.compare(
    passwordInputByUser,
    passwordHash
  );
  return isPasswordValid;
};

module.exports = mongoose.model("User", userSchema);
