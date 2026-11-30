# Scaling Application

![Scaling Application](assets/ScalingApplication.jpg)

1. This is a small application with **less than 100** users active on average.
2. Considering there are **maximum 500** number of users, **Vertical Scaling** seems feasible because as the user grows we get the **paid tier**.
3. Architecture of the application will be **Monolithic** for both **Business Logic Server** and **Multi Agent AI Server**.
4. Choosing **Render Cloud’s free tier** that provides generous amount of resources for this number of users and their activities, deployment of **Business Logic Server** and **Multi Agent AI Server** is applicable.
5. Choosing **Supabase Cloud’s free tier** to host and deploy **database + vector database** as well as **BLOB Storage** for **buckets** is efficient because it also provides generous amount of storage, egress and resources.
6. Choosing **EAS Cloud’s free tier** to store the **builds of the mobile application**, **Google Play Store** is not the option as it is not necessary for this application instead a **custom page with .apk download link** is feasible.

# Authentication and Authorization

![Authentication and Authorization](assets/Auth&Authr.jpg)

1. This application users **JWT** from scratch instead of third party provider.
2. The reason is monitor **Tenants** activities and control **Authentication** of the users.
3. This application uses **email/username-password** based authentication where password is hashed using **Bcrypt** and based on that **token** gets granted for a user.
4. Both type of users have different types of information so the **Identity Claims** as well as different **middleware** for efficient **RBAC**.

# Business Logic Server & Web Sockets

![Business Logic Server & Web Sockets](assets/Server&WebSockets.jpg)

1. The Business Logic Server follows a **Monolithic Architecture**, built using the **Node.js runtime environment** and **Express.js framework** to handle REST API communication, business logic, authentication and authorization.
2. For real-time communication between users, the application implements **WebSocket-based communication** instead of relying exclusively on traditional HTTP request-response communication.
3. Traditional HTTP follows a request-response model, making it less suitable for continuous bidirectional communication. WebSockets establish a persistent connection between the client and server, allowing both parties to exchange messages independently.
4. The application uses **Socket.IO** to implement event-driven, bidirectional communication. It enables real-time message exchange, connection management, room-based communication and event handling between users.
5. **RabbitMQ** acts as the message broker, facilitating asynchronous message processing. Incoming chat messages are published to a queue and consumed by background workers, which handle database persistence and other message-related operations without blocking the real-time communication layer.
6. The Business Logic Server uses **Prisma ORM** to interact with the relational database. Prisma provides type-safe database queries, schema management, migrations and simplified handling of complex relational structures.
