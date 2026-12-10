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

# Multi Agent Server

![Multi Agent Server](assets/MultiAgent.jpg)

1. The Multi Agent Server follows a Monolithic Architecture as well built with FastAPI in Python.
2. There are 3 types of AI Agent and a Tool.
   1. AI Agent to Triage
   2. AI Agent to Evaluate
   3. AI Agent to Chat with Memory (RAG)
3. This server also communicates with the Client and the Business Logic Server to store unique data for each user in the vector database.
4. Unlike Business Logic Server, this server operates over HTTP model for it’s REST API where each operations with the agents have their own APIs.
5. An LLM and Embedding model are used with Phidata to develop agents and handle vector database operations.

# Databases and Buckets

![Databases & Buckets](assets/DatabaseBuckets.jpg)

1. This applications involves **heavy relational schemas** so **PostgreSQL** as the **main database** which communicates with **Business Logic Server**.
2. **Prisma** is suitable to handle all types of queries efficiently so instead of writing queries manually an **ORM** is introduced to write efficient codes with seamless database operations as results.
3. For **vector database**, same **PostgreSQL** main database is used with the extension of **pgVector**, which enables seamless vector data storing in the same database so it becomes easy to manage the data and communicate with the **Multi Agent Server**.
4. All sorts of documents and media data **(BLOB)** aren’t stored in the database instead they are efficiently managed and stored in buckets in a storage where space is enough and egress is feasible.
5. **Supabase** provides both **PostgreSQL** database as well **BLOB Storage** to store the **buckets**.

# Caching

![Caching](assets/Caching.jpg)

1. This application involves **heavy reading**.
2. Fetching from the **database** for **every request** would be **heavy on the resources** and **inefficient** for the user experience as well.
3. Adding a **caching memory** from **Redis** would be feasible as **read-heavy** features like **home feeds**, **chats** will take less time than **mundane fetching**.
4. **Assign Cache keys** to the **APIs** where heavy reading takes place and fetch from the cache first (**cache hit**), if it is not stored in the cache memory (**cache miss**) fetch from the database then store it in the **cache memory**.
5. To make home feed fetching more efficient, add a **cron job** that’ll hit database every time cached data **expires from the memory** as per time. This will result in **less loading** and **fast serve** of data every kind of users.

# Tech Stack

**Languages**: TypeScript, Python.

**Environment**: Node.js.

**Frontend**: Next.js, TailwindCSS, ShadCN.<br />
**Network**: Axios.<br />
**State Management**: Zustand.<br />
**BLOB Storage**: Supabase Buckets.

**Business Logic Server**: Express, Socket.io.<br />
**Message-Broker**: RabbitMQ.<br />
**Authentication**: Json Web Token (Plain).<br />
**Caching**: Redis.<br />
**ORM**: Prisma.

**Multi Agent AI Server**: FastAPI.<br />
**AI Models**: LLM(**OpenAI gpt-oss-20b)**, Embedding Model(**MongoDB** **voyage-4**).<br />
**Agents & Tools**: Phidata, DuckDuckGo.

**Database & Vector Database**: PostgreSQL + pgVector.

**Deployment**: Vercel, Supabase, Render.
