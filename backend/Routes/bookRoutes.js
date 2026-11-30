import express from "express";
import { authenticateToken, authorizeRoles } from "../middleware/authMiddleware.js";
import { applyFine, clearFine, getFineSettings, getIssues, getStudentIssue, issueManualBooks, returnBook, updateFineSettings } from "../controllers/bookController.js";



const bookRouter = express.Router();

bookRouter.get('/fine-settings', authenticateToken, getFineSettings)
bookRouter.get('/issue/student', authenticateToken, authorizeRoles("user"), getStudentIssue);

//admin
bookRouter.get('/issue', authenticateToken, authorizeRoles("admin"), getIssues);
bookRouter.post('/issue-manual', authenticateToken, authorizeRoles("admin"), issueManualBooks);

bookRouter.put("/issues/:id/return", authenticateToken, authorizeRoles("admin"), returnBook);
bookRouter.put("/issue/:id/fine" , authenticateToken, authorizeRoles("user"), applyFine);

bookRouter.put("/issue/:id/clear-fine", authenticateToken, authorizeRoles("user"), clearFine);
bookRouter.put("/fine-settings", authenticateToken, authorizeRoles("user"), updateFineSettings);

export default bookRouter;