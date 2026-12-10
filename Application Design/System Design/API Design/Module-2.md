# Module - 2: Manage Officer and Contractor Profile

<aside>

Buildings APIs to manage account settings of the Procurement Officer and Contractor.

1. Reset Password Procurement Officer.<br /><br />

2. Reset Password Contractor.<br /><br />

3. Update Procurement Officer account.<br />
4. Delete Procurement Officer account.<br /><br />

5. Update Contractor account.<br />
6. Delete Contractor account.

</aside>

## 2.1 - Reset/Change password for Procurement Officer

![Reset/Change password for Procurement Officer](assets/2.1.jpg)

```jsx
Method: PUT
Endpoint: /api/officer/profile/reset-password
Header: Authorization
Authentication: Required
```

1. Check if **Procurement Officer** is logged in.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Use the **unique ID** from the **Request Headers** to reset password.
3. Enter the **current password**.
   1. If this doesn’t match the original password of that user, **Status 500** → Throw error of incorrect password input.
4. Enter the **new password**.
   1. This password needs to be valid, if not, **Status 500** → Throw error for password not following requirements.
5. Hash the password using **Bcrypt**.
6. Update the **new password** over **existing password** and save the **hashed password** to the **database**.
7. **Status 200** → Return message for password updation.

## 2.2 - Reset/Change password for Contractor

![Reset/Change password for Contractor](assets/2.3.jpg)

```jsx
Method: PUT
Endpoint: /api/contractor/profile/reset-password
Header: Authorization
Authentication: Required
```

1. Check if **Contractor** is logged in.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Use the **unique ID** from the **Request Headers** to reset password.
3. Enter the **current password**.
   1. If this doesn’t match the original password of that user, **Status 500** → Throw error of incorrect password input.
4. Enter the **new password**.
   1. This password needs to be valid, if not, **Status 500** → Throw error for password not following requirements.
5. Hash the password using **Bcrypt**.
6. Update the **new password** over **existing password** and save it to the **database**.
7. **Status 200** → Return message for password updation.

## 2.3 - Update Procurement Officer account

![Update Procurement Officer account](assets/2.3.jpg)

```jsx
Method: PUT
Endpoint: /api/officer/profile
Header: Authorization
Authentication: Required
```

1. Check if **Procurement Officer** is logged in.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Use the **unique ID** from the **Request Headers** to reset password.
3. Enter **name**, **username**, **contact**, **region** and **branch**.
4. Check whether the **username** is available.
   1. If not, **Status 500** → Throw error for username is already used by another user.
5. Check whether the **contact** is available.
   1. If not, **Status 500** → Throw error for contact number being already used by another user.
6. Update the data with the user and save it to the **database**.
7. **Status 200** → Return a message for data being updated with updated data.

## 2.4 - Delete Procurement Officer account

![Delete Procurement Officer account](assets/2.4.jpg)

```jsx
Method: DELETE
Endpoint: /api/officer/profile
Header: Authorization
Authentication: Required
```

1. Check if **Procurement Officer** is logged in.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Use the **unique ID** from the **Request Headers** to delete the account.
3. Delete the account + Delete all the user data with that profile.
4. **Status 200** → Return the message to user that their profile no longer exists.

## 2.5 - Update Contractor account

![Update Contractor account](assets/2.5.jpg)

```jsx
Method: PUT
Endpoint: /api/contractor/profile
Header: Authorization
Authentication: Required
```

1. Check if **Contractor** is logged in.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Use the **unique ID** from the **Request Headers** to reset password.
3. Enter **name**, **username**, **contact**, **agency details**.
4. Check whether the **username** is available.
   1. If not, **Status 500** → Throw error for username is already used by another user.
5. Check whether the **contact** is available.
   1. If not, **Status 500** → Throw error for contact number being already used by another user.
6. Update the data with the user and save it to the **database**.
7. **Status 200** → Return a message for data being updated with updated data.

## 2.6 - Delete Contractor account

![Delete Contractor account](assets/2.6.jpg)

```jsx
Method: DELETE
Endpoint: /api/contractor/profile
Header: Authorization
Authentication: Required
```

1. Check if **Contractor** is logged in.
   1. If it violates this condition, **Status 401** → Throw error and tell you are not authorized to use this feature.
2. Use the **unique ID** from the **Request Headers** to delete the account.
3. Delete the account + Delete all the user data with that profile.
4. **Status 200** → Return the message to user that their profile no longer exists.
