# Procurement Officer Stories

## 1. Account Registration

1. I want to create a verified unique account.
2. I want to use some of my personal details as well as the government branch I work in.
3. My personal details includes information like Full Name, Email, Phone number.
4. Government Branches are created according to the Cities, I choose the government branch where I work.
5. Optionally a profile picture and the must required strong hashed password.
6. I want the application to already suggest me a username and if I like it I will keep else I will change. While I change it should check for availability as well.
7. After my account is successfully created, I shouldn’t be able to access the application as I need to be authorized first by the application management team.

## 2. Account Signing In

1. After my account is created and successfully authorized, I need my credentials to login.
2. Since this is a protected account, I want to use Email or Username based signing in with the hashed password that I had set.
3. If anything fails, application should explain the exact error.
4. I want to be stay logged in over a week, so that whenever I open the application again, I mustn’t log in again.

## 3. Logging out of the Account

1. I want a feature where I want to log out of the system whenever I want.
2. After logging out, I must not get to use any feature of the application.

## 4. Forgetting Password

1. There are chances that I will forget my own password.
2. To reset it, I want to have a feature where I will enter my username or email to verify my identity.
3. The system then checks the account details and resets the old password then send the new password to the email.
4. I use the new password to log in back to the application.

## 5. Home Feed

1. I want to see a home feed where there are all sorts of posts available randomly posted by my fellow co-workers.
2. I want to see this in a scrolling paginated formation.
3. I want a filter options to fetch posts according to branches, and stages of the post.
4. I want to see other options to reroute the screen in a tab.

## 6. Settings

1. I want to have a settings screen where I can manage my profile.
2. In the same screen I want to change or reset my password.
3. I want to see all the posts uploaded by me.
4. I want to see how many contractors are there in the same city as my branch.

## 7. Contractors List

1. I want to have a screen with a router in tabs to see a list of all contractors.
2. By default it should show me for my city but in filters I can change it.
3. I want to have a filter where I can sort or filter according to the years of experience and total projects successfully completed by the contractors.
4. I want to open the profile of the contractor to see more details as well like, what kind the projects they have completed in the past.
5. In the list as well as their profile, I want an option to message them directly as well.
6. They cannot message me, until I message them.

## 8. Banning a Contractor

1. I want to have the authority to ban a contractor if it is misbehaving or running a scam business.
2. If I find contractors with profiles that is not aligned to the motive, I want to use a feature that’ll ban them from using the application.
3. In this ban, their account will still be existing though when they try to log in, it must fail and tell them that they are banned because their profiles aren’t aligned with the purpose of the application.

## 9. Post Management

1. I want to upload a post on the application where it’s duplicate cannot exist.
2. I want to have a title, a description which can either be manual or AI generated, pictures of the issue (optional), location and the Tender document (unique).
3. I want this post to have 4 stages:
   1. Open
   2. Triage
   3. Finalizing
   4. Closed
4. Post must be available to everyone but prioritized to the contractors and fellow officers nearby.
5. On this post contractors can upload their Bidding documents along with a message.
6. Only 10 uploads are allowed per post.
7. To start the Triage state I want the post to have a 48 hours duration to automatically end the Open state.
   1. All Contractors whose bids are in the post must be notified that the post is under Triage state.
8. In Triage State I want an AI Agent to filter and remove all the misaligned and weak bids and only select Top 3 among them.
9. Once the Top 3 Bids are selected, all the rest of the Bids are removed from the post.
   1. All Contractors whose bids are removed from the post must be notified that the post is under Finalizing state and their Bidding got rejected.
   2. All Contractors whose bids are selected must be notified that the post is under Finalizing state and their Biddings are in selection process.
10. Then in the Finalizing stage, I want the another AI Agent to read the Bidding documents carefully and map against the Tender document.
11. Then Evaluate the confidence with every little detail pointing why a Bidding document is highly aligned to the Tender document’s requirements.
12. During this stage, after the evaluation, I want another AI Agent to chat with to decide which document to finalize, since closing needs involvement of human.
13. I will chat with the AI Agent and then finalize the Bidding.
14. Once the finalizing stage is completed, I can chat with the selected Contractor for future events.
    1. Rest of the Bidding documents are removed and those Contractors are notified that Procurement Officer went with the highly aligned Contractor.
15. When the post is uploaded and is in open stage, I being human can make mistakes so I want a feature to update the post.
16. There can be a change of plan within the government team that handles Tender, so I want to delete the Tender whenever I want.
17. Fetching of Tender is explained in the Home Feed (**ref 5. Home Feed**).

## 10. Chatting with the Contractor

1. I want to have a dedicated tab where all contractors are fetched (**ref 7. Contractors List**).
2. A contractor must never start a chat, it has not feature to do so.
3. Chat is only created when I trigger the feature.
4. I want to chat to Contractor with the only motive when it’s Bidding document is selected I can ask for updates and results.
5. Chat should only be textual and there should be no media sharing.
6. I have the full authority to delete the chat whenever I want and doing so also erases the whole chat from the Contractor as well.
