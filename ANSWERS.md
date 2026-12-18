1.Why do findMany and count run in one transaction? What could go wrong if they did not?
transaction: The page items and total should describe the same filtered query, and the transaction groups both database reads together. Otherwise, an event inserted or deleted between them could make the returned items and total disagree. Nuance: PostgreSQL’s default READ COMMITTED isolation can still give each query a different snapshot; strict same-snapshot consistency requires REPEATABLE READ
2.A client sends sort=passwordHash. What would happen without the @IsIn check?
without @IsIn: sort=passwordHash could reach the dynamic Prisma orderBy. Since that isn’t a valid Event sort field, Prisma would reject it—likely causing a server error. If an unintended sensitive field were valid, allowing it could expose information through ordering.
3.Name three ways to tell a file's type: the file name, the Content-Type header, the first bytes. Which can the client fake, and which does our API trust?
The client can fake the filename and the Content-Type header. The API trusts the file’s first bytes (its content signature) for the type check, rather than those client-provided labels.
4.Why does the request logger not log request bodies or the Authorization header?
Request bodies and Authorization headers can contain passwords, personal data, and access tokens. Excluding them reduces the risk of sensitive information leaking into logs.
5.The search box waits 300 ms before it asks the server, and the store ignores out-of-date answers. Describe the bug each one prevents.
Waiting 300 ms (debouncing) avoids sending a request for every keystroke. Ignoring out-of-date answers prevents a slower response to an older search from replacing the newer results.
