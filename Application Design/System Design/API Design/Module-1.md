# Module - 1: User Authentication and Authorization

<aside>

**Buildings APIs to register both type of users, authorize them and authenticate them to the application while maintaining token and states throughout the application. Also managing profile of both type of users.**

**1. Register Procurement Officer.**<br />
**2. Login Procurement Officer.**<br />
**3. Logout Procurement Officer.**<br /><br />
**4. Register Contractor.**<br />
**5. Login Contractor.**<br />
**6. Logout Contractor.**<br /><br />
**7. Forget Password Procurement Officer (Opted).**<br />
**8. Reset Password Procurement Officer (For next Module).**<br /><br />
**9. Forget Password Contractor (Opted).**<br />
**10. Reset Password Contractor (For next Module).**<br /><br />
**11. Fetch Procurement Officer account.**<br />
**12. Update Procurement Officer account (For next Module).**<br />
**13. Delete Procurement Officer account (For next Module).**<br /><br />
**14. Fetch Contractor account.**<br />
**15. Update Contractor account (For next Module).**<br />
**16. Delete Contractor account (For next Module).**<br /><br />
**17. Check Procurement Officer username.**<br /><br />
**18. Check Contractor username.**

</aside>

## **1.1 - Register Procurement Officer**

```jsx
**Method:** POST
**Endpoint:** /api/officer/signup
**Header**: None
**Authentication**: Not Required
```

![Register Procurement Officer](assets/1.1.jpg)

1. Enter **Full Name**, **Email**, **Phone number** and **Profile picture URL(opt.)**.
   1. If these fields aren’t entered, **Status 400** → Throw error and tell required fields are missing.
2. Check whether user with the same email exists in the database.
   1. **Status 500** → Throw error and tell user to login as their account already exists this application.
3. **Generate** a unique **username** using **email** and check for it’s existence.
   1. If user changes the **username** and that username exists in the **database**, **Status 500** → Throw error and tell that same username is already taken.
4. Select **Region** and **Government Branch**.
   1. If these fields aren’t selected, **Status 400** → Throw error and tell to select as they are required fields.
5. Enter **Password**.
   1. If password is not entered or the length of characters is less than 10, **Status 400** → Throw error and tell to use a strong password.
6. Hash the **Password** using **BCrypt**.
7. Keep the **verification status** to **false as default** for this API.
8. Store the **user** into the appropriate **table** in the **database**.
9. **Status 201** → Do not return the **user information** except a **message** that their account has been created and redirect to **verification** screen.

## **1.2 - Login Procurement Officer**

```jsx
**Method:** POST
**Endpoint:** /api/officer/signin
**Header**: None
**Authentication**: Not Required
```

![Login Procurement Officer](assets/1.2.jpg)

1. Enter **Email or Username and Password**.
   1. If these fields aren’t entered, **Status 400** → Throw error and tell required fields are missing.
   2. If Password is incorrect, Status 500 ->Throw error and tell entered password is incorrect.
2. Check whether user with the same email doesn’t exists in the database.
   1. **Status 500** → Throw error and tell user to create an account to use this application.
3. Generate the **token** for this specific user using **JWT**.
4. **Status 200** → Do not return the **user information** except the **token** and redirect to **verification** screen.

## **1.4 - Register Contractor**

```jsx
**Method:** POST
**Endpoint:** /api/contractor/signup
**Header**: None
**Authentication**: Not Required
```

![Register Contractor](assets/1.4.jpg)

1. Enter **Full Name**, **Email**, **Phone number** and **Profile picture URL(opt.)**.
   1. If these fields aren’t entered, **Status 400** → Throw error and tell required fields are missing.
2. Check whether user with the same email exists in the database.
   1. **Status 500** → Throw error and tell user to login as their account already exists this application.
3. **Generate** a unique **username** using **email** and check for it’s existence.
   1. If user changes the **username** and that username exists in the **database**, **Status 500** → Throw error and tell that same username is already taken.
4. Enter **Agency** details like **Name**, **Location** and **Years of Experience**.
   1. If these fields aren’t entered, **Status 400** → Throw error and tell setup their agency as it a requirement.
5. Enter **Password**.
   1. If password is not entered or the length of characters is less than 10, **Status 400** → Throw error and tell to use a strong password.
6. Hash the **Password** using **BCrypt**.
7. Keep the **verification status** to **false as default** for this API.
8. Store the **user** into the appropriate **table** in the **database**.
9. **Status 201** → Do not return the **user information** except a **message** that their account has been created and redirect to **verification** screen.

## **1.5 - Login Contractor**

```jsx
**Method:** POST
**Endpoint:** /api/contractor/signin
**Header**: None
**Authentication**: Not Required
```

![Login Contractor](assets/1.5.jpg)

1. Enter **Email or Username and Password**.
   1. If these fields aren’t entered, **Status 400** → Throw error and tell required fields are missing.
   2. If Password is incorrect, **Status 500** ->Throw error and tell entered password is incorrect.
2. Check whether user with the same email doesn’t exists in the database.
   1. **Status 500** → Throw error and tell user to create an account to use this application.
3. Generate the **token** for this specific user using **JWT**.
4. **Status 200** → Do not return the **user information** except the **token** and redirect to **verification** screen.

## **1.7 - Reset Procurement Officer Password**

```jsx
**Method:** PUT
**Endpoint:** /api/officer/reset/password
**Header**: Authorization
**Authentication**: Required
```

![Reset Procurement Officer Password](assets/1.7.jpg)

1. Check if **Procurement Officer** is logged in and **verification** status is **true**.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Enter **Existing Password**.
   1. If this field isn’t entered, **Status 400** → Throw error and tell to type the current password.
3. Check whether the **Current Password** is correct.
   1. If Password is incorrect, **Status 500** ->Throw error and tell entered password is incorrect.
4. Enter **New Password**.
   1. If these field isn’t entered, **Status 400** → Throw error and tell to set a new password.
5. Hash the **New Password** using **BCrypt**.
6. **Update** the value in the appropriate **field** of that user in the **database**.
7. **Status 200** → Do not return anything and redirect to **verification** screen.

## **1.8 - Forget Procurement Officer Password**

```jsx
**Method:** PATCH
**Endpoint:** /api/officer/forget/password
**Header**: Authorization
**Authentication**: Required
```

![Forget Procurement Officer Password](assets/1.8.jpg)

1. Check if **Procurement Officer** is logged in and **verification** status is **true**.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Enter **Email**.
   1. If this field isn’t entered, **Status 400** → Throw error and tell to enter the email.
3. Check whether the **Email** exists in the **database**.
   1. If not, Status 500 → Throw error and tell user to create account as their account don’t exist.
4. Generate random 10 character password string.
5. Hash the **Generated Password** using **BCrypt**.
6. **Update** the value in the appropriate **field** of that user in the **database**.
7. **Status 200** → Do not return anything but a message that they have received a new password on the **Email**.

## **1.9 - Reset Contractor Password**

```jsx
**Method:** PUT
**Endpoint:** /api/contractor/reset/password
**Header**: Authorization
**Authentication**: Required
```

![Forget Procurement Officer Password](assets/1.9.jpg)

1. Check if **Contractor** is logged in and **verification** status is **true**.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Enter **Existing Password**.
   1. If this field isn’t entered, **Status 400** → Throw error and tell to type the current password.
3. Check whether the **Current Password** is correct.
   1. If Password is incorrect, **Status 500** ->Throw error and tell entered password is incorrect.
4. Enter **New Password**.
   1. If these field isn’t entered, **Status 400** → Throw error and tell to set a new password.
5. Hash the **New Password** using **BCrypt**.
6. **Update** the value in the appropriate **field** of that user in the **database**.
7. **Status 200** → Do not return anything and redirect to **verification** screen.

## **1.10 - Forget Contractor Password**

```jsx
**Method:** PATCH
**Endpoint:** /api/contractor/forget/password
**Header**: Authorization
**Authentication**: Required
```

![Forget Procurement Officer Password](assets/1.10.jpg)

1. Check if **Contractor** is logged in and **verification** status is **true**.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Enter **Email**.
   1. If this field isn’t entered, **Status 400** → Throw error and tell to enter the email.
3. Check whether the **Email** exists in the **database**.
   1. If not, Status 500 → Throw error and tell user to create account as their account don’t exist.
4. Generate random 10 character password string.
5. Hash the **Generated Password** using **BCrypt**.
6. **Update** the value in the appropriate **field** of that user in the **database**.
7. **Status 200** → Do not return anything but a message that they have received a new password on the **Email**.

## **1.11 - Fetch Procurement Officer Profile**

```jsx
**Method:** GET
**Endpoint:** /api/officer/profile
**Header**: Authorization
**Authentication**: Required
```

![Forget Procurement Officer Password](assets/1.11.jpg)

1. Check if **Procurement Officer** is logged in and **verification** status is **true**.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Use the **unique ID** from the **Request Headers** to fetch the profile.
3. Fetch everything except the **Password**.
4. **Status 200** → Return the user data.

## **1.14 - Fetch Contractor Profile**

```jsx
**Method:** GET
**Endpoint:** /api/contractor/profile
**Header**: Authorization
**Authentication**: Required
```

![Forget Procurement Officer Password](assets/1.14.jpg)

1. Check if **Contractor** is logged in and **verification** status is **true**.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Use the **unique ID** from the **Request Headers** to fetch the profile.
3. Fetch everything except the **Password**.
4. **Status 200** → Return the user data.

## **1.17 - Check Procurement Officer Username Availability**

```jsx
**Method:** GET
**Endpoint:** /api/officer/check/username
**Header**: None
**Authentication**: Not Required
```

![Forget Procurement Officer Password](assets/1.17.jpg)

1. Enter **Username**.
   1. If this field isn’t entered, **Status 400** → Throw error and tell to enter the username.
2. Check whether this **Username** already exists in the **database**.
   1. If yes, Status 500 → Throw error and tell user that this username has already been taken.
3. **Status 200** → Return a message that this **Username** is available.

## **1.18 - Check Contractor Username Availability**

```jsx
**Method:** GET
**Endpoint:** /api/contractor/check/username
**Header**: None
**Authentication**: Not Required
```

![Forget Procurement Officer Password](assets/1.18.jpg)

1. Enter **Username**.
   1. If this field isn’t entered, **Status 400** → Throw error and tell to enter the username.
2. Check whether this **Username** already exists in the **database**.
   1. If yes, Status 500 → Throw error and tell user that this username has already been taken.
3. **Status 200** → Return a message that this **Username** is available.
