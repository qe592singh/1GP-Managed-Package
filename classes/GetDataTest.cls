@isTest
public class GetDataTest {

    @testSetup
    static void setupData() {
        // Create test Accounts
        List<Account> accList = new List<Account>();
        for(Integer i = 0; i < 3; i++){
            accList.add(new Account(
                Name = 'Test Account ' + i,
                Rating = 'Hot',
                Type = 'Customer',
                Phone = '1234567890'
            ));
        }
        insert accList;

        // Create Contacts for first Account
List<Contact> contList = new List<Contact>();
for(Integer i = 0; i < 2; i++){
    contList.add(new Contact(
        FirstName = 'Test',
        LastName = 'Contact ' + i, // REQUIRED FIELD
        Email = 'test'+i+'@mail.com',
        AccountId = accList[0].Id
    ));
}
insert contList;

        // Create Opportunities for first Account
        List<Opportunity> oppList = new List<Opportunity>();
        for(Integer i = 0; i < 2; i++){
            oppList.add(new Opportunity(
                Name = 'Test Opp ' + i,
                CloseDate = Date.today().addDays(10),
                StageName = 'Prospecting',
                AccountId = accList[0].Id
            ));
        }
        insert oppList;
    }

    @isTest
    static void testGetAllAccounts() {
        Test.startTest();
        List<Account> accs = GetData.getAllAccounts();
        Test.stopTest();

        System.assert(accs.size() > 0, 'Accounts should be returned');
    }

    @isTest
    static void testGetRelatedContacts() {
        Account acc = [SELECT Id FROM Account LIMIT 1];

        Test.startTest();
        List<Contact> conts = GetData.getRelatedContacts(acc.Id);
        Test.stopTest();

        System.assertNotEquals(null, conts, 'Contacts list should not be null');
    }

    @isTest
    static void testGetRelatedOpportunities() {
        Account acc = [SELECT Id FROM Account LIMIT 1];

        Test.startTest();
        List<Opportunity> opps = GetData.getRelatedOpportunities(acc.Id);
        Test.stopTest();

        System.assertNotEquals(null, opps, 'Opportunities list should not be null');
    }

    @isTest
    static void testCreateAccount() {
        Account acc = new Account(Name = 'New Test Account');

        Test.startTest();
        Id accId = GetData.createAccount(acc);
        Test.stopTest();

        System.assertNotEquals(null, accId, 'Account Id should be returned');
    }

    @isTest
    static void testGetAccountDetails() {
        Account acc = [SELECT Id FROM Account LIMIT 1];

        Test.startTest();
        Account result = GetData.getAccountDetails(acc.Id);
        Test.stopTest();

        System.assertEquals(acc.Id, result.Id, 'Returned Account should match');
    }

    @isTest
    static void testDeleteSelectedAccountItems() {
        List<Account> accs = [SELECT Id FROM Account LIMIT 2];
        List<Id> accIds = new List<Id>();
        for(Account a : accs){
            accIds.add(a.Id);
        }

        Test.startTest();
        GetData.deletedSelectedAccountItems(accIds);
        Test.stopTest();

        List<Account> deletedAccs = [SELECT Id FROM Account WHERE Id IN :accIds];
        System.assertEquals(0, deletedAccs.size(), 'Accounts should be deleted');
    }

    @isTest
    static void testUpdateAccount() {
        Account acc = [SELECT Id, Name FROM Account LIMIT 1];
        acc.Name = 'Updated Name';

        Test.startTest();
        Id updatedId = GetData.updateAccount(acc);
        Test.stopTest();

        Account updatedAcc = [SELECT Name FROM Account WHERE Id = :updatedId];
        System.assertEquals('Updated Name', updatedAcc.Name, 'Account should be updated');
    }
}