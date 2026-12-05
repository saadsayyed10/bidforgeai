/**
 * @file officer.test.ts
 * @description Comprehensive test suite for Officer API
 * Tests cover: Service layer, Controller layer, and Route/Integration layer
 * Uses: Jest for testing framework, Supertest for HTTP integration testing
 */

// ============================================================================
// IMPORTS & SETUP
// ============================================================================

import request from "supertest";           // HTTP assertion library for testing Express apps
import express from "express";             // Express framework for creating test app
import jwt from "jsonwebtoken";            // JWT for generating test tokens
import bcrypt from "bcryptjs";             // For password hashing in tests

// Import Prisma client for database operations
import prisma from "../lib/prisma";

// Import the actual service, controller, and routes we're testing
import * as officerService from "../api/services/officer.service";
import * as officerController from "../api/controllers/officer.controller";
import officerRouter from "../api/routes/officer.route";
import { envConfig } from "../config/env.config";
import { protectOfficerRoute } from "../middlewares/auth.middleware";

// ============================================================================
// TEST APP SETUP
// ============================================================================

/**
 * Creates a test Express app with the officer routes mounted
 * This allows us to test the full HTTP layer (routes + controllers + middleware)
 */
const createTestApp = (): express.Express => {
  const app = express();
  app.use(express.json());                    // Parse JSON request bodies
  app.use("/api/officer", officerRouter);     // Mount officer routes under /api/officer
  return app;
};

// ============================================================================
// TEST DATA & HELPERS
// ============================================================================

// Base test officer data - used across multiple tests
const baseOfficerData = {
  name: "Test Officer",
  email: "test.officer@example.com",
  contact: 9876543210,
  username: "testofficer",
  region: "North",
  branch: "Delhi",
  password: "password123",
  profilePictureUrl: "https://example.com/profile.jpg",
};

// Counter for generating unique test data
let testCounter = 0;

/**
 * Generates unique test data to avoid conflicts
 * @returns Unique officer data object
 * Uses contact range 9876543210 - 9876544000 (officer range)
 */
const generateTestOfficerData = () => {
  testCounter++;
  const suffix = testCounter.toString();
  return {
    ...baseOfficerData,
    email: `test.officer.${suffix}@example.com`,
    username: `testofficer${suffix}`,
    contact: 9876543210 + (testCounter * 100), // Officer range: 9876543310, 9876543410, etc.
  };
};

/**
 * Resets the test counter - call in beforeAll to ensure fresh counter per test run
 */
const resetTestCounter = () => {
  testCounter = 0;
};

/**
 * Generates a valid JWT token for testing protected routes
 * @param officerId - The officer ID to encode in the token
 * @returns A signed JWT token string
 */
const generateTestToken = (officerId: string): string => {
  return jwt.sign({ userId: officerId }, envConfig.JWT_SECRET!, {
    expiresIn: "1h",
  });
};

/**
 * Cleans up test data from database
 * Deletes officers with test emails and contact numbers to ensure clean state
 */
const cleanupTestData = async (): Promise<void> => {
  await prisma.officer.deleteMany({
    where: {
      OR: [
        { email: { startsWith: "test.officer." } },
        { contact: { gte: 9876543000, lte: 9876550000 } }, // Wider range to cover all test contacts
      ],
    },
  });
};

// ============================================================================
// JEST LIFECYCLE HOOKS
// ============================================================================

/**
 * Runs before all tests - ensures clean database state
 */
beforeAll(async () => {
  resetTestCounter();  // Reset counter for fresh test run
  await cleanupTestData();
});

/**
 * Runs after all tests - cleans up test data
 */
afterAll(async () => {
  await cleanupTestData();
  await prisma.$disconnect();  // Close Prisma connection
});

// ============================================================================
// SERVICE LAYER TESTS
// ============================================================================

describe("Officer Service Layer", () => {
  // ---------------------------------------------------------------------------
  // registerOfficerService Tests
  // ---------------------------------------------------------------------------

  describe("registerOfficerService", () => {
    /**
     * Test: Should successfully register a new officer
     * Verifies: Officer is created in database with hashed password
     */
    it("should register a new officer successfully", async () => {
      const testData = generateTestOfficerData();

      // Call the service function
      await officerService.registerOfficerService(testData);

      // Verify officer was created in database
      const createdOfficer = await prisma.officer.findUnique({
        where: { email: testData.email },
      });

      // Assertions
      expect(createdOfficer).not.toBeNull();                    // Officer exists
      expect(createdOfficer?.name).toBe(testData.name);         // Name matches
      expect(createdOfficer?.email).toBe(testData.email);       // Email matches
      expect(createdOfficer?.username).toBe(testData.username); // Username matches
      expect(createdOfficer?.region).toBe(testData.region);     // Region matches
      expect(createdOfficer?.branch).toBe(testData.branch);     // Branch matches
      // Contact is stored as BigInt in DB, convert to number for comparison
      expect(Number(createdOfficer?.contact)).toBe(testData.contact);   // Contact matches
      expect(createdOfficer?.profilePictureUrl).toBe(testData.profilePictureUrl); // Profile URL matches
      expect(createdOfficer?.password).not.toBe(testData.password); // Password is hashed
      expect(createdOfficer?.password).toBeTruthy();            // Password hash exists

      // Verify password was properly hashed with bcrypt
      const isValidHash = await bcrypt.compare(
        testData.password,
        createdOfficer!.password
      );
      expect(isValidHash).toBe(true);
    });

    /**
     * Test: Should throw error when registering with existing email
     * Verifies: Duplicate email prevention works
     */
    it("should throw error when email already exists", async () => {
      // Create first officer
      const testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);

      // Try to register another officer with same email
      const duplicateData = {
        ...testData,
        username: "differentusername", // Different username, same email
      };

      // Expect the service to throw an error
      await expect(
        officerService.registerOfficerService(duplicateData)
      ).rejects.toThrow("Your account already exists on this application, please login");
    });

    /**
     * Test: Should throw error when registering with existing username
     * Verifies: Duplicate username prevention works
     */
    it("should throw error when username already exists", async () => {
      // Create first officer
      const testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);

      // Try to register another officer with same username
      const duplicateData = {
        ...testData,
        email: "different@example.com", // Different email, same username
      };

      // Expect the service to throw an error
      await expect(
        officerService.registerOfficerService(duplicateData)
      ).rejects.toThrow("Your account already exists on this application, please login");
    });

    /**
     * Test: Should register officer without profile picture URL
     * Verifies: Optional profilePictureUrl field works correctly
     */
    it("should register officer without profile picture", async () => {
      const testData = generateTestOfficerData();
      // @ts-ignore - intentionally removing optional field
      delete testData.profilePictureUrl;

      await officerService.registerOfficerService(testData);

      const createdOfficer = await prisma.officer.findUnique({
        where: { email: testData.email },
      });

      expect(createdOfficer).not.toBeNull();
      expect(createdOfficer?.profilePictureUrl).toBeNull(); // Should be null in DB
    });
  });

  // ---------------------------------------------------------------------------
  // loginOfficerService Tests
  // ---------------------------------------------------------------------------

  describe("loginOfficerService", () => {
    let createdOfficerId: string;
    let testData: ReturnType<typeof generateTestOfficerData>;

    beforeEach(async () => {
      testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);
      const officer = await prisma.officer.findUnique({
        where: { email: testData.email },
      });
      createdOfficerId = officer!.id;
    });

    /**
     * Test: Should return JWT token on successful login with email
     * Verifies: Valid credentials return a token
     */
    it("should return token on successful login with email", async () => {
      const loginData = {
        email: testData.email,
        username: "", // Not used when email provided
        password: testData.password,
      };

      const token = await officerService.loginOfficerService(loginData);

      // Assertions
      expect(token).toBeDefined();        // Token exists
      expect(typeof token).toBe("string"); // Token is a string
      expect(token.length).toBeGreaterThan(0); // Token has content

      // Verify token is valid JWT
      const decoded = jwt.verify(token, envConfig.JWT_SECRET!) as { userId: string };
      expect(decoded.userId).toBe(createdOfficerId);
    });

    /**
     * Test: Should return JWT token on successful login with username
     * Verifies: Login works with username instead of email
     */
    it("should return token on successful login with username", async () => {
      const loginData = {
        email: "", // Not used when username provided
        username: testData.username,
        password: testData.password,
      };

      const token = await officerService.loginOfficerService(loginData);

      expect(token).toBeDefined();
      expect(typeof token).toBe("string");

      const decoded = jwt.verify(token, envConfig.JWT_SECRET!) as { userId: string };
      expect(decoded.userId).toBe(createdOfficerId);
    });

    /**
     * Test: Should throw error for non-existent officer
     * Verifies: Invalid email/username returns error
     */
    it("should throw error for non-existent officer", async () => {
      const loginData = {
        email: "nonexistent@example.com",
        username: "nonexistent",
        password: "password123",
      };

      await expect(
        officerService.loginOfficerService(loginData)
      ).rejects.toThrow("No account was found with this information. Please create your account");
    });

    /**
     * Test: Should throw error for incorrect password
     * Verifies: Wrong password returns error
     */
    it("should throw error for incorrect password", async () => {
      const loginData = {
        email: testData.email,
        username: "",
        password: "wrongpassword",
      };

      await expect(
        officerService.loginOfficerService(loginData)
      ).rejects.toThrow("Entered password is incorrect. If you have forgetten your password, please reset your password");
    });

    /**
     * Test: Should throw error when both email and username are empty
     * Verifies: Validation requires at least one identifier
     */
    it("should throw error when both email and username are empty", async () => {
      const loginData = {
        email: "",
        username: "",
        password: testData.password,
      };

      await expect(
        officerService.loginOfficerService(loginData)
      ).rejects.toThrow("No account was found with this information. Please create your account");
    });
  });

  // ---------------------------------------------------------------------------
  // getOfficerProfileService Tests
  // ---------------------------------------------------------------------------

  describe("getOfficerProfileService", () => {
    let createdOfficerId: string;
    let testData: ReturnType<typeof generateTestOfficerData>;

    beforeEach(async () => {
      testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);
      const officer = await prisma.officer.findUnique({
        where: { email: testData.email },
      });
      createdOfficerId = officer!.id;
    });

    /**
     * Test: Should return officer profile without password
     * Verifies: Profile excludes password field
     */
    it("should return officer profile without password", async () => {
      const profile = await officerService.getOfficerProfileService(createdOfficerId);

      // Assertions - verify all expected fields are present
      expect(profile).toBeDefined();
      expect(profile.id).toBe(createdOfficerId);
      expect(profile.name).toBe(testData.name);
      expect(profile.email).toBe(testData.email);
      expect(profile.username).toBe(testData.username);
      expect(profile.region).toBe(testData.region);
      expect(profile.branch).toBe(testData.branch);
      expect(profile.contact).toBe(testData.contact);
      expect(profile.profilePictureUrl).toBe(testData.profilePictureUrl);
      expect(profile.createdAt).toBeDefined();
      expect(profile.verification).toBeDefined();

      // CRITICAL: Password should NOT be in the response
      expect(profile).not.toHaveProperty("password");
    });

    /**
     * Test: Should return contact as number (not BigInt)
     * Verifies: BigInt serialization fix works
     */
    it("should return contact as number", async () => {
      const profile = await officerService.getOfficerProfileService(createdOfficerId);

      expect(typeof profile.contact).toBe("number");
      expect(profile.contact).toBe(testData.contact);
    });

    /**
     * Test: Should throw error for non-existent officer
     * Verifies: Proper error handling for invalid ID
     */
    it("should throw error for non-existent officer", async () => {
      const fakeId = "00000000-0000-0000-0000-000000000000";

      await expect(
        officerService.getOfficerProfileService(fakeId)
      ).rejects.toThrow("Officer not found");
    });
  });

  // ---------------------------------------------------------------------------
  // checkOfficerUsernameService Tests
  // ---------------------------------------------------------------------------

  describe("checkOfficerUsernameService", () => {
    /**
     * Test: Should return true when username exists
     * Verifies: Existing username detection works
     */
    it("should return true when username exists", async () => {
      // First create an officer
      const testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);

      // Check if username exists
      const exists = await officerService.checkOfficerUsernameService(testData.username);

      expect(exists).toBe(true);
    });

    /**
     * Test: Should return false when username does not exist
     * Verifies: Non-existing username detection works
     */
    it("should return false when username does not exist", async () => {
      const exists = await officerService.checkOfficerUsernameService("nonexistentusername");

      expect(exists).toBe(false);
    });

    /**
     * Test: Should be case-sensitive
     * Verifies: Username check respects case sensitivity
     */
    it("should be case-sensitive", async () => {
      const testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);

      // Check with different case
      const exists = await officerService.checkOfficerUsernameService("TESTOFFICER");

      expect(exists).toBe(false);
    });
  });
});

// ============================================================================
// CONTROLLER LAYER TESTS
// ============================================================================

describe("Officer Controller Layer", () => {
  // Mock Response object helper
  const createMockResponse = (): { res: Partial<express.Response>; json: jest.Mock; status: jest.Mock } => {
    const json = jest.fn().mockReturnThis();
    const status = jest.fn().mockReturnValue({ json });
    const res = { json, status };
    return { res: res as Partial<express.Response>, json, status };
  };

  // Mock Request object helper
  const createMockRequest = (body: any = {}, params: any = {}, user: any = null): Partial<express.Request> => {
    return {
      body,
      params,
      user,
    } as Partial<express.Request>;
  };

  // ---------------------------------------------------------------------------
  // registerOfficerController Tests
  // ---------------------------------------------------------------------------

  describe("registerOfficerController", () => {
    /**
     * Test: Should return 201 and success message on successful registration
     * Verifies: Controller calls service and returns proper response
     */
    it("should return 201 and success message on successful registration", async () => {
      const testData = generateTestOfficerData();
      const req = createMockRequest(testData);
      const { res, json, status } = createMockResponse();

      await officerController.registerOfficerController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(201);
      expect(json).toHaveBeenCalledWith({
        success: true,
        message: "Your account has been created successfully. Please wait until our Team verify you",
      });
    });

    /**
     * Test: Should return 500 when service throws error
     * Verifies: Error handling in controller
     */
    it("should return 500 when service throws error", async () => {
      // Register first officer
      const testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);

      // Try to register duplicate
      const req = createMockRequest(testData);
      const { res, json, status } = createMockResponse();

      await officerController.registerOfficerController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith({
        success: false,
        error: "Your account already exists on this application, please login",
      });
    });
  });

  // ---------------------------------------------------------------------------
  // loginOfficerController Tests
  // ---------------------------------------------------------------------------

  describe("loginOfficerController", () => {
    let testData: ReturnType<typeof generateTestOfficerData>;

    beforeEach(async () => {
      testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);
    });

    /**
     * Test: Should return 200 and token on successful login
     * Verifies: Controller returns token from service
     */
    it("should return 200 and token on successful login", async () => {
      const req = createMockRequest({
        email: testData.email,
        username: "",
        password: testData.password,
      });
      const { res, json, status } = createMockResponse();

      await officerController.loginOfficerController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          token: expect.any(String),
        })
      );
    });

    /**
     * Test: Should return 500 for invalid credentials
     * Verifies: Error handling for failed login
     */
    it("should return 500 for invalid credentials", async () => {
      const req = createMockRequest({
        email: testData.email,
        username: "",
        password: "wrongpassword",
      });
      const { res, json, status } = createMockResponse();

      await officerController.loginOfficerController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.any(String),
        })
      );
    });
  });

  // ---------------------------------------------------------------------------
  // getOfficerProfileController Tests
  // ---------------------------------------------------------------------------

  describe("getOfficerProfileController", () => {
    let createdOfficerId: string;
    let testData: ReturnType<typeof generateTestOfficerData>;

    beforeEach(async () => {
      testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);
      const officer = await prisma.officer.findUnique({
        where: { email: testData.email },
      });
      createdOfficerId = officer!.id;
    });

    /**
     * Test: Should return 200 and profile data for authenticated user
     * Verifies: Controller uses (req as any).user.id to fetch profile
     */
    it("should return 200 and profile for authenticated user", async () => {
      // Create request with user attached (simulating auth middleware)
      const req = createMockRequest({}, {}, { id: createdOfficerId });
      const { res, json, status } = createMockResponse();

      await officerController.getOfficerProfileController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            id: createdOfficerId,
            name: testData.name,
            email: testData.email,
            username: testData.username,
            contact: testData.contact, // Should be number, not BigInt
          }),
        })
      );

      // Verify password is NOT in response
      const responseData = json.mock.calls[0][0].data;
      expect(responseData).not.toHaveProperty("password");
    });

    /**
     * Test: Should return 500 for non-existent user
     * Verifies: Error handling when user not found
     */
    it("should return 500 for non-existent user", async () => {
      const fakeId = "00000000-0000-0000-0000-000000000000";
      const req = createMockRequest({}, {}, { id: fakeId });
      const { res, json, status } = createMockResponse();

      await officerController.getOfficerProfileController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: "Officer not found",
        })
      );
    });
  });

  // ---------------------------------------------------------------------------
  // checkOfficerUsernameController Tests
  // ---------------------------------------------------------------------------

  describe("checkOfficerUsernameController", () => {
    /**
     * Test: Should return exists: true for existing username
     * Verifies: Controller returns username availability
     */
    it("should return exists: true for existing username", async () => {
      const testData = generateTestOfficerData();
      await officerService.registerOfficerService(testData);

      const req = createMockRequest({}, { username: testData.username });
      const { res, json, status } = createMockResponse();

      await officerController.checkOfficerUsernameController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        success: true,
        data: { exists: true },
      });
    });

    /**
     * Test: Should return exists: false for non-existing username
     * Verifies: Controller returns username availability
     */
    it("should return exists: false for non-existing username", async () => {
      const req = createMockRequest({}, { username: "nonexistent" });
      const { res, json, status } = createMockResponse();

      await officerController.checkOfficerUsernameController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith({
        success: true,
        data: { exists: false },
      });
    });
  });
});

// ============================================================================
// ROUTE / INTEGRATION TESTS (Full HTTP Layer)
// ============================================================================

describe("Officer Routes / Integration Tests", () => {
  let app: express.Express;
  let createdOfficerId: string;
  let testToken: string;
  let testData: ReturnType<typeof generateTestOfficerData>;

  // Create fresh app instance for each test suite
  beforeAll(() => {
    app = createTestApp();
  });

  beforeEach(async () => {
    testData = generateTestOfficerData();
    await officerService.registerOfficerService(testData);
    const officer = await prisma.officer.findUnique({
      where: { email: testData.email },
    });
    createdOfficerId = officer!.id;
    testToken = generateTestToken(createdOfficerId);
  });

  // ---------------------------------------------------------------------------
  // POST /api/officer/signup Tests
  // ---------------------------------------------------------------------------

  describe("POST /api/officer/signup", () => {
    /**
     * Test: Should register new officer and return 201
     * Verifies: Full HTTP request/response cycle for registration
     */
    it("should register new officer and return 201", async () => {
      const newOfficerData = generateTestOfficerData();

      const response = await request(app)
        .post("/api/officer/signup")
        .send(newOfficerData)
        .expect(201);

      expect(response.body).toEqual({
        success: true,
        message: "Your account has been created successfully. Please wait until our Team verify you",
      });

      // Verify officer was actually created in database
      const createdOfficer = await prisma.officer.findUnique({
        where: { email: newOfficerData.email },
      });
      expect(createdOfficer).not.toBeNull();
      expect(createdOfficer?.name).toBe(newOfficerData.name);
    });

    /**
     * Test: Should return 500 for duplicate email
     * Verifies: Duplicate email handling in full stack
     */
    it("should return 500 for duplicate email", async () => {
      const response = await request(app)
        .post("/api/officer/signup")
        .send(testData)
        .expect(500);

      expect(response.body).toEqual({
        success: false,
        error: "Your account already exists on this application, please login",
      });
    });

    /**
     * Test: Should return 500 for duplicate username
     * Verifies: Duplicate username handling in full stack
     */
    it("should return 500 for duplicate username", async () => {
      const duplicateData = generateTestOfficerData();
      duplicateData.username = testData.username; // Same username

      const response = await request(app)
        .post("/api/officer/signup")
        .send(duplicateData)
        .expect(500);

      expect(response.body).toEqual({
        success: false,
        error: "Your account already exists on this application, please login",
      });
    });

    /**
     * Test: Should register officer without optional profilePictureUrl
     * Verifies: Optional field handling
     */
    it("should register officer without profile picture", async () => {
      const dataWithoutProfile = generateTestOfficerData();
      // @ts-ignore - intentionally removing optional field
      delete dataWithoutProfile.profilePictureUrl;

      const response = await request(app)
        .post("/api/officer/signup")
        .send(dataWithoutProfile)
        .expect(201);

      expect(response.body.success).toBe(true);

      const createdOfficer = await prisma.officer.findUnique({
        where: { email: dataWithoutProfile.email },
      });
      expect(createdOfficer?.profilePictureUrl).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // POST /api/officer/signin Tests
  // ---------------------------------------------------------------------------

  describe("POST /api/officer/signin", () => {
    /**
     * Test: Should login with email and return token
     * Verifies: Full login flow with email
     */
    it("should login with email and return token", async () => {
      const response = await request(app)
        .post("/api/officer/signin")
        .send({
          email: testData.email,
          username: "",
          password: testData.password,
        })
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          success: true,
          token: expect.any(String),
        })
      );

      // Verify token is valid
      const decoded = jwt.verify(response.body.token, envConfig.JWT_SECRET!) as { userId: string };
      expect(decoded.userId).toBe(createdOfficerId);
    });

    /**
     * Test: Should login with username and return token
     * Verifies: Full login flow with username
     */
    it("should login with username and return token", async () => {
      const response = await request(app)
        .post("/api/officer/signin")
        .send({
          email: "",
          username: testData.username,
          password: testData.password,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();

      const decoded = jwt.verify(response.body.token, envConfig.JWT_SECRET!) as { userId: string };
      expect(decoded.userId).toBe(createdOfficerId);
    });

    /**
     * Test: Should return 500 for wrong password
     * Verifies: Invalid password handling
     */
    it("should return 500 for wrong password", async () => {
      const response = await request(app)
        .post("/api/officer/signin")
        .send({
          email: testData.email,
          username: "",
          password: "wrongpassword",
        })
        .expect(500);

      expect(response.body).toEqual(
        expect.objectContaining({
          success: false,
          error: expect.stringContaining("password"),
        })
      );
    });

    /**
     * Test: Should return 500 for non-existent officer
     * Verifies: Non-existent user handling
     */
    it("should return 500 for non-existent officer", async () => {
      const response = await request(app)
        .post("/api/officer/signin")
        .send({
          email: "nonexistent@example.com",
          username: "nonexistent",
          password: "password123",
        })
        .expect(500);

      expect(response.body).toEqual(
        expect.objectContaining({
          success: false,
          error: expect.stringContaining("account"),
        })
      );
    });
  });

  // ---------------------------------------------------------------------------
  // GET /api/officer/profile Tests (Protected Route)
  // ---------------------------------------------------------------------------

  describe("GET /api/officer/profile (Protected)", () => {
    /**
     * Test: Should return 401 without Authorization header
     * Verifies: Auth middleware rejects requests without token
     */
    it("should return 401 without Authorization header", async () => {
      const response = await request(app)
        .get("/api/officer/profile")
        .expect(401);

      expect(response.body).toEqual({
        success: false,
        error: "Token is missing",
      });
    });

    /**
     * Test: Should return 401 with invalid token format
     * Verifies: Auth middleware validates Bearer format
     */
    it("should return 401 with invalid token format", async () => {
      const response = await request(app)
        .get("/api/officer/profile")
        .set("Authorization", "InvalidToken")
        .expect(401);

      expect(response.body).toEqual({
        success: false,
        error: "Token is missing",
      });
    });

    /**
     * Test: Should return 401 with invalid/expired token
     * Verifies: Auth middleware validates token signature
     */
    it("should return 401 with invalid token", async () => {
      const response = await request(app)
        .get("/api/officer/profile")
        .set("Authorization", "Bearer invalid.token.here")
        .expect(401);

      expect(response.body).toEqual({
        success: false,
        error: expect.any(String), // JWT verification error
      });
    });

    /**
     * Test: Should return 200 with profile for valid token
     * Verifies: Full protected route flow works
     */
    it("should return 200 with profile for valid token", async () => {
      const response = await request(app)
        .get("/api/officer/profile")
        .set("Authorization", `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            id: createdOfficerId,
            name: testData.name,
            email: testData.email,
            username: testData.username,
            region: testData.region,
            branch: testData.branch,
            contact: testData.contact, // Should be number
            profilePictureUrl: testData.profilePictureUrl,
            createdAt: expect.any(String),
            verification: expect.any(Boolean), // Service returns verification field
          }),
        })
      );

      // Verify password is NOT in response
      expect(response.body.data).not.toHaveProperty("password");
      // Verify contact is number (not BigInt)
      expect(typeof response.body.data.contact).toBe("number");
    });

    /**
     * Test: Should return 401 for token of non-existent officer
     * Verifies: Auth middleware checks user exists in DB
     */
    it("should return 401 for token of non-existent officer", async () => {
      // Create token for non-existent user
      const fakeToken = generateTestToken("00000000-0000-0000-0000-000000000000");

      const response = await request(app)
        .get("/api/officer/profile")
        .set("Authorization", `Bearer ${fakeToken}`)
        .expect(401);

      expect(response.body).toEqual({
        success: false,
        error: "Failed to get user payload data from token",
      });
    });
  });

  // ---------------------------------------------------------------------------
  // GET /api/officer/check/username/:username Tests (Public Route)
  // ---------------------------------------------------------------------------

  describe("GET /api/officer/check/username/:username (Public)", () => {
    /**
     * Test: Should return exists: true for existing username
     * Verifies: Public username availability check
     */
    it("should return exists: true for existing username", async () => {
      const response = await request(app)
        .get(`/api/officer/check/username/${testData.username}`)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: { exists: true },
      });
    });

    /**
     * Test: Should return exists: false for non-existing username
     * Verifies: Public username availability check
     */
    it("should return exists: false for non-existing username", async () => {
      const response = await request(app)
        .get("/api/officer/check/username/nonexistentusername")
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: { exists: false },
      });
    });

    /**
     * Test: Should be case-sensitive
     * Verifies: Username check respects case
     */
    it("should be case-sensitive", async () => {
      const response = await request(app)
        .get(`/api/officer/check/username/${testData.username.toUpperCase()}`)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: { exists: false },
      });
    });

    /**
     * Test: Should not require authentication
     * Verifies: No auth middleware on this route
     */
    it("should not require authentication", async () => {
      // No Authorization header needed
      const response = await request(app)
        .get("/api/officer/check/username/anyusername")
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("exists");
    });
  });
});

// ============================================================================
// MIDDLEWARE TESTS
// ============================================================================

describe("Officer Auth Middleware (protectOfficerRoute)", () => {
  let app: express.Express;
  let createdOfficerId: string;
  let testToken: string;
  let testData: ReturnType<typeof generateTestOfficerData>;

  beforeAll(() => {
    // Create a test app with a protected test route
    app = express();
    app.use(express.json());

    // Test route that uses the protectOfficerRoute middleware
    app.get("/test-protected", protectOfficerRoute, (req: express.Request, res: express.Response) => {
      res.status(200).json({
        success: true,
        userId: (req as any).user.id,
      });
    });
  });

  beforeEach(async () => {
    testData = generateTestOfficerData();
    await officerService.registerOfficerService(testData);
    const officer = await prisma.officer.findUnique({
      where: { email: testData.email },
    });
    createdOfficerId = officer!.id;
    testToken = generateTestToken(createdOfficerId);
  });

  /**
   * Test: Should attach user to request on valid token
   * Verifies: Middleware correctly decodes and attaches user
   */
  it("should attach user to request on valid token", async () => {
    const response = await request(app)
      .get("/test-protected")
      .set("Authorization", `Bearer ${testToken}`)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      userId: createdOfficerId,
    });
  });

  /**
   * Test: Should return 401 for missing token
   * Verifies: Middleware rejects unauthenticated requests
   */
  it("should return 401 for missing token", async () => {
    const response = await request(app)
      .get("/test-protected")
      .expect(401);

    expect(response.body).toEqual({
      success: false,
      error: "Token is missing",
    });
  });

  /**
   * Test: Should return 401 for malformed token
   * Verifies: Middleware validates Bearer format
   */
  it("should return 401 for malformed token", async () => {
    const response = await request(app)
      .get("/test-protected")
      .set("Authorization", "NotBearer token")
      .expect(401);

    expect(response.body).toEqual({
      success: false,
      error: "Token is missing",
    });
  });

  /**
   * Test: Should return 401 for invalid token signature
   * Verifies: Middleware validates JWT signature
   */
  it("should return 401 for invalid token signature", async () => {
    const response = await request(app)
      .get("/test-protected")
      .set("Authorization", "Bearer invalid.signature.token")
      .expect(401);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toBeDefined();
  });

  /**
   * Test: Should return 401 for token of deleted/non-existent user
   * Verifies: Middleware checks user exists in database
   */
  it("should return 401 for token of non-existent user", async () => {
    const fakeToken = generateTestToken("00000000-0000-0000-0000-000000000000");

    const response = await request(app)
      .get("/test-protected")
      .set("Authorization", `Bearer ${fakeToken}`)
      .expect(401);

    expect(response.body).toEqual({
      success: false,
      error: "Failed to get user payload data from token",
    });
  });
});