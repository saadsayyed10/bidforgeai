# Scaling Application

![Scaling Application](assets/ScalingApplication.jpg)

1. This is a small application with **less than 100** users active on average.
2. Considering there are **maximum 500** number of users, **Vertical Scaling** seems feasible because as the user grows we get the **paid tier**.
3. Architecture of the application will be **Monolithic** for both **Business Logic Server** and **Multi Agent AI Server**.
4. Choosing **Render Cloud’s free tier** that provides generous amount of resources for this number of users and their activities, deployment of **Business Logic Server** and **Multi Agent AI Server** is applicable.
5. Choosing **Supabase Cloud’s free tier** to host and deploy **database + vector database** as well as **BLOB Storage** for **buckets** is efficient because it also provides generous amount of storage, egress and resources.
6. Choosing **EAS Cloud’s free tier** to store the **builds of the mobile application**, **Google Play Store** is not the option as it is not necessary for this application instead a **custom page with .apk download link** is feasible.
