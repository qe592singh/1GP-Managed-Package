import { LightningElement,api } from 'lwc';
import LightningToast from "lightning/toast";
import getRelatedContacts from "@salesforce/apex/GetData.getRelatedContacts";
import getAccountDetails from "@salesforce/apex/GetData.getAccountDetails";

export default class childRelatedContacts extends LightningElement {
    @api accid;
    accountName="";

    contactDetails = [];

    connectedCallback(){
        getRelatedContacts({accId:this.accid})
        .then(result=>{
            console.log("related contacts: ",result);
            this.contactDetails = result;
        })
        .catch(error=>{
            console.log("error while fetching related contact: ",error);
        })


        getAccountDetails({accId:this.accid})
        .then(result=>{
            this.contactForm.AccountId = result.Id;
            this.accountName = result.Name;
        })
        .catch(error=>{
            this.showToast(
                "Error While Geting Account in Child Contact",
                error.body?.message || error.message,
                "error"
            );
        })
    }

    // NEW CONTACT MODAL 
    contactForm = {
        FirstName: "",
        LastName:"",
        AccountId: "",
        Phone:""
    };

    isNewContactModalOpen = false;

    handleNewContactModal(){
        console.log("in the handle contact modal method");
        this.isNewContactModalOpen = true;
    }
    
    handleChange(e){
        let fieldName = e.target.name;
        let value = e.target.value;

        this.contactForm = {
        ...this.contactForm,
        [fieldName]: value
            };
    }

    closeModal(){
        this.isNewContactModalOpen = false;
    }

    handleCreateNewContact(){
        console.log("create contact button clicked");
    }

    async showToast(label,message,variant){
        await LightningToast.show({
            label: label,
            message: message,
            mode: "stinky",
            variant: variant
        })
    }
}