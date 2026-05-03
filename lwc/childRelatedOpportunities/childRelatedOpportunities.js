import { LightningElement,api } from 'lwc';
import getRelatedOpportunities from "@salesforce/apex/GetData.getRelatedOpportunities";

export default class ChildRelatedOpportunities extends LightningElement {
    @api accid;

    opportunityDetails = [];

    connectedCallback(){
        getRelatedOpportunities({accId:this.accid})
        .then(result=>{
            console.log("related opportunities: ",result);
            this.opportunityDetails = result;
        })
        .catch(error=>{
            console.log("error while fetching related opportunity: ",error);
        })
    }
}