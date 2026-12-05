# BidForge AI

An **AI** powered social media **Mobile** application for **Procurement Officer** to upload **Tender** and select **Contractor’s Bidding** based on **Triage** and **Confidence Evaluation** with **RAG** and **Chatting** features over the **Web Sockets**.

!["End to End Flow"](./Application%20Design/assets/diagram.jpg)

1. The application supports two distinct user roles:
   1. Procurement Officer
   2. Contractor
2. Both user types must register and authenticate to access the application.
3. Registration for a **Procurement Officer** account requires the following details:
   1. Full name
   2. Email address
   3. Unique username
   4. Phone number
   5. Government branch
   6. Profile picture
   7. Password
4. Registration for a **Contractor** account requires the following details:
   1. Full name
   2. Email address
   3. Unique username
   4. Phone number
   5. Agency name
   6. Profile picture
   7. Password
5. Both user types can log in using either their email address or username along with their password.
6. A Procurement Officer can publish a Tender post containing:
   1. Officer details
   2. Location
   3. Images of the issue (up to 4)
   4. Description (automatically summarized by AI from the uploaded tender document)
   5. Tender document
7. Published Tender posts are visible to all Contractors, allowing them to submit their bids.
8. Each post accepts up to 10 bids, limited to one submission per unique Contractor.
9. 48 hours after publication, bidding closes automatically and the triage process begins.
10. During this filtering phase, the post transitions into the **Triage State**, in which:
    1. The 1st AI Agent scans all submitted bidding documents and shortlists the top 3 best-fitting candidates.
    2. Rejected Contractors receive a notification stating that their bids were not accepted.
    3. The top 3 shortlisted Contractors receive a notification confirming that their bids have been accepted and have advanced to the selection stage.
11. During the **Selection Stage**, the Procurement Officer can:
    1. Directly message each shortlisted Contractor to negotiate terms or ask clarifying questions.
    2. Trigger the 2nd AI Agent to evaluate the top 3 bidding documents and assign confidence ratings.
    3. Review an AI-generated comparative summary highlighting key differentiators (e.g., why one bid outperforms another).
12. Following the evaluation process, the post enters the **Finalizing Stage**, in which:
    1. The Procurement Officer can chat with the 3rd AI Agent to ask follow-up questions about the tender and bidding documents.
    2. Using insights from the AI Agent alongside direct Contractor negotiations, the Procurement Officer finalizes the winning bid.
13. Once the winning bid is finalized, the relevant Contractors are notified and the Tender post is closed.
14. Both user types have access to a Settings section to view recent activity, manage their profile, log out, and configure account preferences.
