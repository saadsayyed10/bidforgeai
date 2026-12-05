/**
 * @file contractor.test.ts
 * @description Comprehensive test suite for Contractor API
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
import * as contractorService from "../api/services/contractor.service";
import * as contractorController from "../api/controllers/contractor.controller";
import contractorRouter from "../api/routes/contractor.route";
import { envConfig } from "../config/env.config";
import { protectContractorRoute } from "../middlewares/auth.middleware";

// ============================================================================
// TEST APP SETUP
// ============================================================================

/**
 * Creates a test Express app with the contractor routes mounted
 * This allows us to test the full HTTP layer (routes + controllers + middleware)
 */
const createTestApp = (): express.Express => {
  const app = express();
  app.use(express.json());                        // Parse JSON request bodies
  app.use("/api/contractor", contractorRouter);   // Mount contractor routes under /api/contractor
  return app;
};

// ============================================================================
// TEST DATA & HELPERS
// ============================================================================

// Base test contractor data - used across multiple tests
const baseContractorData = {
  name: "Test Contractor",
  email: "test.contractor@example.com",
  contact: 9876543210,
  username: "testcontractor",
  agency: {
    name: "Test Agency",
    yoe: 5,
    location: "Mumbai",
  },
  password: "password123",
  profilePictureUrl: "https://example.com/profile.jpg",
};

// Counter for generating unique test data
let testCounter = 0;

/**
 * Generates unique test data to avoid conflicts
 * @returns Unique contractor data object
 */
const generateTestContractorData = () => {
  testCounter++;
  const suffix = testCounter.toString();
  return {
    ...baseContractorData,
    email: `test.contractor.${suffix}@example.com`,
    username: `testcontractor${suffix}`,
    contact: 9876543210 + (testCounter * 100), // Use wider range to avoid conflicts
    agency: {
      name: `Test Agency ${suffix}`,
      yoe: 5 + (testCounter % 10),
      location: "Mumbai",
    },
  };
};

/**
 * Generates a valid JWT token for testing protected routes
 * @param contractorId - The contractor ID to encode in the token
 * @returns A signed JWT token string
 */
const generateTestToken = (contractorId: string): string => {
  return jwt.sign({ userId: contractorId }, envConfig.JWT_SECRET!, {
    expiresIn: "1h",
  });
};

/**
 * Cleans up test data from database
 * Deletes contractors with test emails and contact numbers to ensure clean state
 */
const cleanupTestData = async (): Promise<void> => {
  await prisma.contractor.deleteMany({
    where: {
      OR: [
        { email: { startsWith: "test.contractor." } },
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

describe("Contractor Service Layer", () => {
  // ---------------------------------------------------------------------------
  // registerContractorService Tests
  // ---------------------------------------------------------------------------

  describe("registerContractorService", () => {
    /**
     * Test: Should successfully register a new contractor
     * Verifies: Contractor is created in database with hashed password
     */
    it("should register a new contractor successfully", async () => {
      const testData = generateTestContractorData();

      // Call the service function
      await contractorService.registerContractorService(testData);

      // Verify contractor was created in database
      const createdContractor = await prisma.contractor.findUnique({
        where: { email: testData.email },
      });

      // Assertions
      expect(createdContractor).not.toBeNull();                    // Contractor exists
      expect(createdContractor?.name).toBe(testData.name);         // Name matches
      expect(createdContractor?.email).toBe(testData.email);       // Email matches
      expect(createdContractor?.username).toBe(testData.username); // Username matches
      expect(createdContractor?.agency).toEqual(testData.agency);  // Agency matches
      expect(createdContractor?.contact).toBeDefined();            // Contact exists
      // Contact is stored as BigInt in DB, convert to number for comparison
      expect(Number(createdContractor?.contact)).toBe(testData.contact);   // Contact matches
      expect(createdContractor?.profilePictureUrl).toBe(testData.profilePictureUrl); // Profile URL matches
      expect(createdContractor?.password).not.toBe(testData.password); // Password is hashed
      expect(createdContractor?.password).toBeTruthy();            // Password hash exists

      // Verify password was properly hashed with bcrypt
      const isValidHash = await bcrypt.compare(
        testData.password,
        createdContractor!.password
      );
      expect(isValidHash).toBe(true);
    });

    /**
     * Test: Should throw error when registering with existing email
     * Verifies: Duplicate email prevention works
     */
    it("should throw error when email already exists", async () => {
      // Create first contractor
      const testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);

      // Try to register another contractor with same email
      const duplicateData = {
        ...testData,
        username: "differentusername", // Different username, same email
      };

      // Expect the service to throw an error
      await expect(
        contractorService.registerContractorService(duplicateData)
      ).rejects.toThrow("Your account already exists on this application, please login");
    });

    /**
     * Test: Should throw error when registering with existing username
     * Verifies: Duplicate username prevention works
     */
    it("should throw error when username already exists", async () => {
      // Create first contractor
      const testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);

      // Try to register another contractor with same username
      const duplicateData = {
        ...testData,
        email: "different@example.com", // Different email, same username
      };

      // Expect the service to throw an error
      await expect(
        contractorService.registerContractorService(duplicateData)
      ).rejects.toThrow("Your account already exists on this application, please login");
    });

    /**
     * Test: Should register contractor without profile picture URL
     * Verifies: Optional profilePictureUrl field works correctly
     */
    it("should register contractor without profile picture", async () => {
      const testData = generateTestContractorData();
      // @ts-ignore - intentionally removing optional field
      delete testData.profilePictureUrl;

      await contractorService.registerContractorService(testData);

      const createdContractor = await prisma.contractor.findUnique({
        where: { email: testData.email },
      });

      expect(createdContractor).not.toBeNull();
      expect(createdContractor?.profilePictureUrl).toBeNull(); // Should be null in DB
    });
  });

  // ---------------------------------------------------------------------------
  // loginContractorService Tests
  // ---------------------------------------------------------------------------

  describe("loginContractorService", () => {
    let createdContractorId: string;
    let testData: ReturnType<typeof generateTestContractorData>;

    beforeEach(async () => {
      testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);
      const contractor = await prisma.contractor.findUnique({
        where: { email: testData.email },
      });
      createdContractorId = contractor!.id;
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

      const token = await contractorService.loginContractorService(loginData);

      // Assertions
      expect(token).toBeDefined();        // Token exists
      expect(typeof token).toBe("string"); // Token is a string
      expect(token.length).toBeGreaterThan(0); // Token has content

      // Verify token is valid JWT
      const decoded = jwt.verify(token, envConfig.JWT_SECRET!) as { userId: string };
      expect(decoded.userId).toBe(createdContractorId);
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

      const token = await contractorService.loginContractorService(loginData);

      expect(token).toBeDefined();
      expect(typeof token).toBe("string");

      const decoded = jwt.verify(token, envConfig.JWT_SECRET!) as { userId: string };
      expect(decoded.userId).toBe(createdContractorId);
    });

    /**
     * Test: Should throw error for non-existent contractor
     * Verifies: Invalid email/username returns error
     */
    it("should throw error for non-existent contractor", async () => {
      const loginData = {
        email: "nonexistent@example.com",
        username: "nonexistent",
        password: "password123",
      };

      await expect(
        contractorService.loginContractorService(loginData)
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
        contractorService.loginContractorService(loginData)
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
        contractorService.loginContractorService(loginData)
      ).rejects.toThrow("No account was found with this information. Please create your account");
    });
  });

  // ---------------------------------------------------------------------------
  // getContractorProfileService Tests
  // ---------------------------------------------------------------------------

  describe("getContractorProfileService", () => {
    let createdContractorId: string;
    let testData: ReturnType<typeof generateTestContractorData>;

    beforeEach(async () => {
      testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);
      const contractor = await prisma.contractor.findUnique({
        where: { email: testData.email },
      });
      createdContractorId = contractor!.id;
    });

    /**
     * Test: Should return contractor profile without password
     * Verifies: Profile excludes password field
     */
    it("should return contractor profile without password", async () => {
      const profile = await contractorService.getContractorProfileService(createdContractorId);

      // Assertions - verify all expected fields are present
      expect(profile).toBeDefined();
      expect(profile.id).toBe(createdContractorId);
      expect(profile.name).toBe(testData.name);
      expect(profile.email).toBe(testData.email);
      expect(profile.username).toBe(testData.username);
      expect(profile.agency).toEqual(testData.agency);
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
      const profile = await contractorService.getContractorProfileService(createdContractorId);

      expect(typeof profile.contact).toBe("number");
      expect(profile.contact).toBe(testData.contact);
    });

    /**
     * Test: Should throw error for non-existent contractor
     * Verifies: Proper error handling for invalid ID
     */
    it("should throw error for non-existent contractor", async () => {
      const fakeId = "00000000-0000-0000-0000-000000000000";

      await expect(
        contractorService.getContractorProfileService(fakeId)
      ).rejects.toThrow("Contractor not found");
    });
  });

  // ---------------------------------------------------------------------------
  // checkContractorUsernameService Tests
  // ---------------------------------------------------------------------------

  describe("checkContractorUsernameService", () => {
    /**
     * Test: Should return true when username exists
     * Verifies: Existing username detection works
     */
    it("should return true when username exists", async () => {
      // First create a contractor
      const testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);

      // Check if username exists
      const exists = await contractorService.checkContractorUsernameService(testData.username);

      expect(exists).toBe(true);
    });

    /**
     * Test: Should return false when username does not exist
     * Verifies: Non-existing username detection works
     */
    it("should return false when username does not exist", async () => {
      const exists = await contractorService.checkContractorUsernameService("nonexistentusername");

      expect(exists).toBe(false);
    });

    /**
     * Test: Should be case-sensitive
     * Verifies: Username check respects case sensitivity
     */
    it("should be case-sensitive", async () => {
      const testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);

      // Check with different case
      const exists = await contractorService.checkContractorUsernameService("TESTCONTRACTOR");

      expect(exists).toBe(false);
    });
  });
});

// ============================================================================
// CONTROLLER LAYER TESTS
// ============================================================================

describe("Contractor Controller Layer", () => {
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
  // registerContractorController Tests
  // ---------------------------------------------------------------------------

  describe("registerContractorController", () => {
    /**
     * Test: Should return 201 and success message on successful registration
     * Verifies: Controller calls service and returns proper response
     */
    it("should return 201 and success message on successful registration", async () => {
      const testData = generateTestContractorData();
      const req = createMockRequest(testData);
      const { res, json, status } = createMockResponse();

      await contractorController.registerContractorController(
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
      // Register first contractor
      const testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);

      // Try to register duplicate
      const req = createMockRequest(testData);
      const { res, json, status } = createMockResponse();

      await contractorController.registerContractorController(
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
  // loginContractorController Tests
  // ---------------------------------------------------------------------------

  describe("loginContractorController", () => {
    let testData: ReturnType<typeof generateTestContractorData>;

    beforeEach(async () => {
      testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);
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

      await contractorController.loginContractorController(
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

      await contractorController.loginContractorController(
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
  // getContractorProfileController Tests
  // ---------------------------------------------------------------------------

  describe("getContractorProfileController", () => {
    let createdContractorId: string;
    let testData: ReturnType<typeof generateTestContractorData>;

    beforeEach(async () => {
      testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);
      const contractor = await prisma.contractor.findUnique({
        where: { email: testData.email },
      });
      createdContractorId = contractor!.id;
    });

    /**
     * Test: Should return 200 and profile data for authenticated user
     * Verifies: Controller uses (req as any).user.id to fetch profile
     */
    it("should return 200 and profile for authenticated user", async () => {
      // Create request with user attached (simulating auth middleware)
      const req = createMockRequest({}, {}, { id: createdContractorId });
      const { res, json, status } = createMockResponse();

      await contractorController.getContractorProfileController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(200);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            id: createdContractorId,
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

      await contractorController.getContractorProfileController(
        req as express.Request,
        res as express.Response
      );

      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: "Contractor not found",
        })
      );
    });
  });

  // ---------------------------------------------------------------------------
  // checkContractorUsernameController Tests
  // ---------------------------------------------------------------------------

  describe("checkContractorUsernameController", () => {
    /**
     * Test: Should return exists: true for existing username
     * Verifies: Controller returns username availability
     */
    it("should return exists: true for existing username", async () => {
      const testData = generateTestContractorData();
      await contractorService.registerContractorService(testData);

      const req = createMockRequest({}, { username: testData.username });
      const { res, json, status } = createMockResponse();

      await contractorController.checkContractorUsernameController(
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

      await contractorController.checkContractorUsernameController(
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

describe("Contractor Routes / Integration Tests", () => {
  let app: express.Express;
  let createdContractorId: string;
  let testToken: string;
  let testData: ReturnType<typeof generateTestContractorData>;

  // Create fresh app instance for each test suite
  beforeAll(() => {
    app = createTestApp();
  });

  beforeEach(async () => {
    testData = generateTestContractorData();
    await contractorService.registerContractorService(testData);
    const contractor = await prisma.contractor.findUnique({
      where: { email: testData.email },
    });
    createdContractorId = contractor!.id;
    testToken = generateTestToken(createdContractorId);
  });

  // ---------------------------------------------------------------------------
  // POST /api/contractor/signup Tests
  // ---------------------------------------------------------------------------

  describe("POST /api/contractor/signup", () => {
    /**
     * Test: Should register new contractor and return 201
     * Verifies: Full HTTP request/response cycle for registration
     */
    it("should register new contractor and return 201", async () => {
      const newContractorData = generateTestContractorData();

      const response = await request(app)
        .post("/api/contractor/signup")
        .send(newContractorData)
        .expect(201);

      expect(response.body).toEqual({
        success: true,
        message: "Your account has been created successfully. Please wait until our Team verify you",
      });

      // Verify contractor was actually created in database
      const createdContractor = await prisma.contractor.findUnique({
        where: { email: newContractorData.email },
      });
      expect(createdContractor).not.toBeNull();
      expect(createdContractor?.name).toBe(newContractorData.name);
    });

    /**
     * Test: Should return 500 for duplicate email
     * Verifies: Duplicate email handling in full stack
     */
    it("should return 500 for duplicate email", async () => {
      const response = await request(app)
        .post("/api/contractor/signup")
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
      const duplicateData = generateTestContractorData();
      duplicateData.username = testData.username; // Same username

      const response = await request(app)
        .post("/api/contractor/signup")
        .send(duplicateData)
        .expect(500);

      expect(response.body).toEqual({
        success: false,
        error: "Your account already exists on this application, please login",
      });
    });

    /**
     * Test: Should register contractor without optional profilePictureUrl
     * Verifies: Optional field handling
     */
    it("should register contractor without profile picture", async () => {
      const dataWithoutProfile = generateTestContractorData();
      // @ts-ignore - intentionally removing optional field
      delete dataWithoutProfile.profilePictureUrl;

      const response = await request(app)
        .post("/api/contractor/signup")
        .send(dataWithoutProfile)
        .expect(201);

      expect(response.body.success).toBe(true);

      const createdContractor = await prisma.contractor.findUnique({
        where: { email: dataWithoutProfile.email },
      });
      expect(createdContractor?.profilePictureUrl).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // POST /api/contractor/signin Tests
  // ---------------------------------------------------------------------------

  describe("POST /api/contractor/signin", () => {
    /**
     * Test: Should login with email and return token
     * Verifies: Full login flow with email
     */
    it("should login with email and return token", async () => {
      const response = await request(app)
        .post("/api/contractor/signin")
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
      expect(decoded.userId).toBe(createdContractorId);
    });

    /**
     * Test: Should login with username and return token
     * Verifies: Full login flow with username
     */
    it("should login with username and return token", async () => {
      const response = await request(app)
        .post("/api/contractor/signin")
        .send({
          email: "",
          username: testData.username,
          password: testData.password,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();

      const decoded = jwt.verify(response.body.token, envConfig.JWT_SECRET!) as { userId: string };
      expect(decoded.userId).toBe(createdContractorId);
    });

    /**
     * Test: Should return 500 for wrong password
     * Verifies: Invalid password handling
     */
    it("should return 500 for wrong password", async () => {
      const response = await request(app)
        .post("/api/contractor/signin")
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
     * Test: Should return 500 for non-existent contractor
     * Verifies: Non-existent user handling
     */
    it("should return 500 for non-existent contractor", async () => {
      const response = await request(app)
        .post("/api/contractor/signin")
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
  // GET /api/contractor/profile Tests (Protected Route)
  // ---------------------------------------------------------------------------

  describe("GET /api/contractor/profile (Protected)", () => {
    /**
     * Test: Should return 401 without Authorization header
     * Verifies: Auth middleware rejects requests without token
     */
    it("should return 401 without Authorization header", async () => {
      const response = await request(app)
        .get("/api/contractor/profile")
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
        .get("/api/contractor/profile")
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
        .get("/api/contractor/profile")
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
        .get("/api/contractor/profile")
        .set("Authorization", `Bearer ${testToken}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            id: createdContractorId,
            name: testData.name,
            email: testData.email,
            username: testData.username,
            agency: testData.agency,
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
     * Test: Should return 401 for token of non-existent contractor
     * Verifies: Auth middleware checks user exists in DB
     */
    it("should return 401 for token of non-existent contractor", async () => {
      // Create token for non-existent user
      const fakeToken = generateTestToken("00000000-0000-0000-0000-000000000000");

      const response = await request(app)
        .get("/api/contractor/profile")
        .set("Authorization", `Bearer ${fakeToken}`)
        .expect(401);

      expect(response.body).toEqual({
        success: false,
        error: "Failed to get user payload data from token",
      });
    });
  });

  // ---------------------------------------------------------------------------
  // GET /api/contractor/check/username/:username Tests (Public Route)
  // ---------------------------------------------------------------------------

  describe("GET /api/contractor/check/username/:username (Public)", () => {
    /**
     * Test: Should return exists: true for existing username
     * Verifies: Public username availability check
     */
    it("should return exists: true for existing username", async () => {
      const response = await request(app)
        .get(`/api/contractor/check/username/${testData.username}`)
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
        .get("/api/contractor/check/username/nonexistentusername")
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
        .get(`/api/contractor/check/username/${testData.username.toUpperCase()}`)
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
        .get("/api/contractor/check/username/anyusername")
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("exists");
    });
  });
});

// ============================================================================
// MIDDLEWARE TESTS
// ============================================================================

describe("Contractor Auth Middleware (protectContractorRoute)", () => {
  let app: express.Express;
  let createdContractorId: string;
  let testToken: string;
  let testData: ReturnType<typeof generateTestContractorData>;

  beforeAll(() => {
    // Create a test app with a protected test route
    app = express();
    app.use(express.json());

    // Test route that uses the protectContractorRoute middleware
    app.get("/test-protected", protectContractorRoute, (req: express.Request, res: express.Response) => {
      res.status(200).json({
        success: true,
        userId: (req as any).user.id,
      });
    });
  });

  beforeEach(async () => {
    testData = generateTestContractorData();
    await contractorService.registerContractorService(testData);
    const contractor = await prisma.contractor.findUnique({
      where: { email: testData.email },
    });
    createdContractorId = contractor!.id;
    testToken = generateTestToken(createdContractorId);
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
      userId: createdContractorId,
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