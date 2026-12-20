//yeh Contacts module ka Controller hai Iska kaam contacts par CRUD operations perform karna hai — yaani contact ko dekhna, search karna, ek contact ki details nikalna, naya contact banana, update karna aur delete karna.
import { Contact } from "../models/contact.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

//Get all contacts
export const getContacts = asyncHandler(async (req, res) => {
    const { search } = req.query;

    const filter = { owner: req.user._id };

    if (search) {
        const rx = new RegExp(search, "i");

        filter.$or = [
            { name: { $regex: rx } },
            { email: { $regex: rx } },
            { company: { $regex: rx } },
        ];
    }

    const contacts = await Contact.find(filter).sort({favorite: -1, name: 1});

    res.json({
        success: true,
        count: contacts.length,
        contacts
    });
});
//Get details of a single contact
export const getContact = asyncHandler(async(req, res) =>{
    const contact = await Contact.findOne({
        _id: req.params.id,
        owner: req.user._id
    });
    if(!contact){
        throw new ApiError(404, "Contact not found");
    }
    res.json({
        success: true,
        contact
    });

});
//creates a new contact
export const createContact = asyncHandler(async(req, res) =>{
    const contact = await Contact.create({
        ...req.body,
        owner: req.user._id
    });
    res.status(201).json({
        success: true,
        contact
    });
});
//updates an existing contact
export const updateContact = asyncHandler(async(req, res) =>{
    const{ owner, ...updates} = req.body;
    const contact = await Contact.findOneAndUpdate(
        { _id: req.params.id, owner: req.user._id },
        updates,
        {new: true, runValidators: true}
    );
    if(!contact){
        throw new ApiError(404, "Contact not found");
    }
    res.json({
        success: true,
        contact
    });
});
//deletes a contact
export const deleteContact = asyncHandler(async(req, res) =>{
    const contact = await Contact.findOneAndDelete({
        _id: req.params.id,
        owner: req.user._id
    });
    if(!contact){
        throw new ApiError(404, "Contact not found");
    }
    res.json({
        success: true,
        message: "Contact deleted successfully"
    });
});
