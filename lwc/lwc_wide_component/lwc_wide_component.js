import { LightningElement,wire } from 'lwc';
import {refreshApex} from "@salesforce/apex";
import LightningToast from "lightning/toast";
import getAllAccounts from "@salesforce/apex/GetData.getAllAccounts";
import createAccount from "@salesforce/apex/GetData.createAccount";
import updateAccount from "@salesforce/apex/GetData.updateAccount";
import getAccountDetails from "@salesforce/apex/GetData.getAccountDetails";
import deletedSelectedAccountItems from "@salesforce/apex/GetData.deletedSelectedAccountItems";

export default class Lwc_wide_component extends LightningElement {

    selectedAccountId
    selectedAccountName

    // first get the accounts 
allAccountRecords = [];
accountRecordResult;
@wire(getAllAccounts)
methodGetAllAccounts(result) {
    this.accountRecordResult = result;
    const {data,error} = result;
    if (data) {
        this.allAccountRecords = data.map(record => {
            return {
                ...record,
                isDropdownOpen: false
            };
        });
    } else if (error) {
        console.error('Error fetching accounts:', error);
    }
}


    connectedCallback(){
        document.addEventListener('click',this.handleOutsideClick);
    }
    disconnectedCallback() {
        document.removeEventListener('click', this.handleOutsideClick);
    }


    // now showing modals 
    isContactModalOpen = false;
    isOpportunityModalOpen = false;

    openContactModal(e){
        this.selectedAccountId = e.currentTarget.dataset.id;
        this.selectedAccountName = e.currentTarget.dataset.name;
        this.isOpportunityModalOpen=false;
        this.isContactModalOpen = true;
    }

    openOpportunityModal(e){
        this.selectedAccountId = e.currentTarget.dataset.id;
        this.selectedAccountName = e.currentTarget.dataset.name;
        this.isContactModalOpen = false;
        this.isOpportunityModalOpen = true;
    }

    closeModal(){
        this.isContactModalOpen = false;
        this.isOpportunityModalOpen = false;
        this.isEditAccountModalOpen = false;
        this.isSelectedDeleteAccountModalOpen = false;
        this.isNewAccountModalOpen = false;
    }

    // DROPDOWN FOR EDIT AND DELETE 
    openDropdownId = null;

    toggleDropdown(e){
        e.stopPropagation();
        let clickedId = e.currentTarget.dataset.id;

        this.allAccountRecords = this.allAccountRecords.map(record=>{
            if(record.Id === clickedId){
            return{
                ...record,
                isDropdownOpen: record.Id === clickedId?!record.isDropdownOpen:false
            }
            }

            return {
            ...record,
            isDropdownOpen: false
        };
        })
    }

    handleOutsideClick = () => {
    this.allAccountRecords = this.allAccountRecords.map(record => {
        return {
            ...record,
            isDropdownOpen: false
        };
    });
}

    // CHECKBOX FUNCATIONALITY 
    checkedItemIds = [];
    saveIdHandler(e){
        let checkItemId = e.currentTarget.dataset.id;

        if(e.target.checked){
            this.checkedItemIds.push(checkItemId);
        }else{
            this.checkedItemIds = this.checkedItemIds.filter(id=> id!==checkItemId);
        }
    }

    // DELETE SELECTED ITEM 
    isSelectedDeleteAccountModalOpen = false;
    handleDeleteSelectedItems(){
        this.isSelectedDeleteAccountModalOpen = !this.isSelectedDeleteAccountModalOpen;
    }

    finalDeleteAccountRecords(){
        deletedSelectedAccountItems({accIds:this.checkedItemIds})
        .then(result=>{
            this.closeModal();
            this.showToast("Accounts Deleted Successfully","Selected Accounts has been deleted","success");
            this.checkedItemIds =[];
            return refreshApex(this.accountRecordResult);
        })
        .catch(error=>{
            this.closeModal();
            this.checkedItemIds =[];
            this.showToast(
            "Error While Creating Account",
            error.body?.message || error.message,
            "error"
        );
            console.log("error while deleting accounts: ",error);
        })
    }

    async showToast(label,message,variant){
        await LightningToast.show({
            label: label,
            message: message,
            mode: "stinky",
            variant: variant
        })
    }

    // NEW ACCOUNT MODAL 
    accountForm = {
        Name: "",
        Rating:"",
        Type: "",
        Phone:""
    };
    
    isNewAccountModalOpen = false;

    handleChange(e){
        let fieldName = e.target.name;
        let value = e.target.value;

        this.accountForm = {
        ...this.accountForm,
        [fieldName]: value
            };
    }

    handleNewAccountModel(){
        this.isNewAccountModalOpen = true;
 }

    handleCreateNewAccount(){
        console.log("Accoutn form details: ",JSON.stringify(this.accountForm));
        createAccount({acc:this.accountForm})
        .then(result=>{
            console.log("result from creting object apex: ",result);
            this.closeModal();
            this.showToast("Accounts Created Successfully","Account has been created with "+result,"success");
            this.accountForm = {
                Name: "",
                Rating:"",
                Type: "",
                Phone:""
            }
            this.ratingValue ="--None--";
            this.typeValue ="--None--";
            return refreshApex(this.accountRecordResult);
        })
        .catch(error=>{
            console.log(error);
            this.showToast(
            "Error While Creating Account",
            error.body?.message || error.message,
            "error"
        );
        })
    }

    // Edit Account Model 
    isEditAccountModalOpen = false;

    openEditAccountModal(e){
        this.selectedAccountId = e.currentTarget.dataset.id;
        this.selectedAccountName = e.currentTarget.dataset.name;

        getAccountDetails({accId: this.selectedAccountId})
        .then(result=>{
            console.log(result);
            this.accountForm = {...result};
        })
        .catch(error=>{
            this.closeModal();
            this.showToast(
            "Error While Creating Account",
            error.body?.message || error.message,
            "error"
            )
        })

        this.isEditAccountModalOpen = true;
    }

    handleUpdateEditAccount(){
          updateAccount({acc:this.accountForm})
            .then(result=>{
                console.log("result from updating object apex: ",result);
                this.closeModal();
                this.showToast("Accounts Updated Successfully","Account has been updated with "+result,"success");
                this.accountForm = {
                    Name: "",
                    Rating:"",
                    Type: "",
                    Phone:""
                }
                this.ratingValue ="--None--";
                this.typeValue ="--None--";
                return refreshApex(this.accountRecordResult);
            })
             .catch(error=>{
                this.closeModal();
                this.showToast(
                "Error While Creating Account",
                error.body?.message || error.message,
                "error"
                )
        })
        this.isEditAccountModalOpen = false;
    }



    // Rating COMBOBOX 
    ratingValue ="--None--";
    get ratingOptions(){
        return [
            {label:'--None--',value:''},
            {label:'Hot',value:'Hot'},
            {label:'Warm',value:'Warm'},
            {label:'Cold',value:'Cold'},
        ]
    }

    // Type Combobox 
    typeValue ="--None--";
    get typeOptions() {
        return [
            { label: '--None--', value: '' },
            { label: 'Prospect', value: 'Prospect' },
            { label: 'Customer - Direct', value: 'Customer - Direct' },
            { label: 'Customer - Channel', value: 'Customer - Channel' },
            { label: 'Channel Partner / Reseller', value: 'Channel Partner / Reseller' },
            { label: 'Installation Partner', value: 'Installation Partner' },
            { label: 'Technology Partner', value: 'Technology Partner' },
            { label: 'Other', value: 'Other' }
        ];
    }

}