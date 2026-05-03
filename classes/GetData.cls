public with sharing class GetData {

    @AuraEnabled(cacheable=true)
    public static List<Account> getAllAccounts(){
            List<Account> accList = [SELECT Id, Name From Account];
            
            return accList;
    }

    @AuraEnabled
    public static List<Contact> getRelatedContacts(Id accId){
        List<Contact> contList = [SELECT Id, Name, Email From Contact Where AccountId=:accId];

        return contList;
    }

    @AuraEnabled
    public static List<Opportunity> getRelatedOpportunities(Id accId){
        List<Opportunity> oppList = [SELECT Id, Name, CloseDate, StageName From Opportunity Where AccountId=:accId];

        return oppList;
    }

    @AuraEnabled 
    public static Id createAccount(Account acc){
        insert acc;
        return acc.Id;
    }

    @AuraEnabled 
    public static Account getAccountDetails(Id accId){
        List<Account> acc = [SELECT Id, Name, Rating, Type, Phone from Account Where Id =: accId Limit 1];
        return acc[0];
    }

    @AuraEnabled
    public static void deletedSelectedAccountItems(List<Id> accIds) {
        if (accIds == null || accIds.isEmpty()) {
            return;
        }
        List<Account> accountsToDelete = [
            SELECT Id 
            FROM Account 
            WHERE Id IN :accIds
        ];
        if (!accountsToDelete.isEmpty()) {
            delete accountsToDelete;
        }

    }

    @AuraEnabled 
    public static Id updateAccount(Account acc){
        update acc;
        return acc.Id;
    }
    
}