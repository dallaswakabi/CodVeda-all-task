const User = require("../models/User.js");

// Generate JWT
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );
};

// Cookie configuration
const cookieOptions = {
  httpOnly: true,
  secure: false, // local HTTP development
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// CREATE USER
exports.createUser = async(req, res) => {
 try {
    const { name, email, password,role} = req.body;
    console.log(email)

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const existingUser = await User.findOne({email});
    if (existingUser) {
      console.log(existingUser)
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    // Never accept role from public signup input
    const user = await User.create({
      name,
      email,
      password,
      role,
    });
  
    const token = generateToken(user._id);

    res.cookie("token", token, cookieOptions);

    return res.status(201).json({
      success:true,
      message: "Registration successful",
      user: {
        id: user?._id,
        name: user?.name,
        email: user?.email,
        role: user?.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success:false,
      message: "Registration failed",
    });
  }
 
};


// READ ALL USERS
exports.getUsers = async(req, res) => {
    try {
        const user = await User.find()
        if(!user) return res.status(404).json({
            sucess:false,
            message:'users not found'
        })
        return res.status(200).json({
            success: true,
            total: user.length,
            data: user
        });  
    } catch (error) {
       res.status(500).json(error)
    }

};


// READ SINGLE USER
exports.getUserById = async(req, res) => {
    const {id} = req.params;
    try {
      const user = await User.findById(id)

        if (!user) {
          return res.status(404).json({
            success: false,
            message: "User not found"
            });
            }
        return res.status(200).json({
          success: true,
          data: user
         });  
    } catch (error) {
       res.status(500).json(error)   
    }
    
};


// UPDATE USER
exports.updateUser = async(req, res) => {
    const {id} = req.params;
    const { name, email, age } = req.body;

     try {
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!name || !email || age === undefined) {
            return res.status(400).json({
                success: false,
                message: "Name, email and age are required"
            });
        }

        const duplicateEmail = await User.findOne({email});

        if (duplicateEmail) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const updatedOne = await User.findOneAndUpdate({email},{name,email,age},{new:true,useFindAndModify:false})
        if(updatedOne){
        return res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: updatedOne
        });
        }else{
        return res.status(400).json({
            success: true,
            message: "User updated failed",
            data: updatedOne
        })
        }
     } catch (error) {
       res.status(500).json(error)
     }


};


// DELETE USER
exports.deleteUser = async(req, res) => {
    const {id} = req.params;
    try {
    const deletedUser = await User.findByIdAndDelete(id)
    if(deletedUser){
     res.status(200).json({
        success: true,
        message: "User deleted successfully",
        data: deletedUser
    });   
    }else{
     res.status(401).json({
     success: false,
     message: "User deleted failed",
     data: deletedUser
    });    
    }
    } catch (error) {
      res.status(500).json(error)
    }

};