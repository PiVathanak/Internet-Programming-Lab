1. The unit tests pass with a fake PrismaService. Name two bugs they can never find, and the kind of test that finds them.
   Unit tests use a fake PrismaService, so they do not interact with a real database.

Two bugs they cannot find are:

- Database schema problems: For example, a missing database table or incorrect column. An integration test can find this.
- Database constraint problems: For example, a unique constraint or foreign key constraint not working correctly. An integration test using a real test database can find this.

2. Why do the e2e tests use their own database, reset before every test, and run one file at a time?

- Own database: To prevent tests from modifying real or development data.
- Reset before every test: To ensure each test starts with clean, predictable data and does not depend on previous tests.
- Run one file at a time: To prevent multiple test files from accessing or modifying the same database simultaneously, which could cause conflicts and unpredictable results.

3. A double click sends two bookings at the same moment. Why does "find a booking first, then create one" not stop it, when the unique constraint does?
   Because of a race condition.

Both requests can check the database at nearly the same time. Both find that no booking exists, so both attempt to create one.

A database unique constraint prevents this because the database enforces uniqueness when inserting records. Only one booking can be created for the same user and event. The other request receives a unique constraint error. 4. Coverage is 100% for a service. Does that mean the service has no bugs? Give an example.
No. 100% code coverage only means that all the measured lines or branches were executed by tests. It does not guarantee that the code produces correct results.

For example, a test might execute a function that calculates a booking price, but the function mistakenly multiplies the price by the number of seats incorrectly. The code is covered, but the result is wrong. 5. In Part B you checked what the app sent to the API and what the user sees, not the component's variables. Why is that better?
Because it tests the application's actual behaviour from the user's perspective rather than its internal implementation.
For example:

- Check that the app sends the correct booking request to the API.
- Check that the user sees the "My bookings" message after booking.
