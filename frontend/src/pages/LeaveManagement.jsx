
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { UserPageLayout } from "./UserPages";
import "./LeaveManagement.css";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

import { format, parseISO, isValid, startOfDay } from "date-fns";

const API = "http://localhost:8000/api/leaves";

const headers = () => ({
    headers: {
        Authorization: `Bearer ${sessionStorage.getItem("access_token")}`
    }
});

export default function LeaveManagement() {
    const [startDateView, setStartDateView] = useState("day");
    const [endDateView, setEndDateView] = useState("day");
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        leave_type: "Casual Leave",
        start_date: "",
        end_date: "",
        reason: ""
    });

    const fetchLeaves = async () => {
        try {
            setLoading(true);

            const response = await axios.get(
                `${API}/my`,
                headers()
            );

            setRecords(response.data || []);
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                "Unable to load leave requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaves();
    }, []);

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.start_date || !form.end_date) {
            toast.error("Please select leave dates.");
            return;
        }

        if (form.end_date < form.start_date) {
            toast.error("End date cannot be before start date.");
            return;
        }

        if (form.reason.trim().length < 5) {
            toast.error("Please enter a valid leave reason.");
            return;
        }

        try {
            setSubmitting(true);

            await axios.post(
                `${API}/my`,
                {
                    ...form,
                    reason: form.reason.trim()
                },
                headers()
            );

            toast.success("Leave request submitted successfully.");

            setForm({
                leave_type: "Casual Leave",
                start_date: "",
                end_date: "",
                reason: ""
            });

            fetchLeaves();
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                "Unable to submit leave request."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const cancelLeave = async (leaveId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this leave request?"
        );

        if (!confirmed) return;

        try {
            await axios.patch(
                `${API}/my/${leaveId}/cancel`,
                {},
                headers()
            );

            toast.success("Leave request cancelled.");
            fetchLeaves();
        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                "Unable to cancel leave request."
            );
        }
    };

    const statusClass = (status) => {
        switch (status) {
            case "Approved":
                return "leave-status-approved";
            case "Rejected":
                return "leave-status-rejected";
            case "Cancelled":
                return "leave-status-cancelled";
            default:
                return "leave-status-pending";
        }
    };

    return (
        <UserPageLayout>
            <div className="user-page leave-page">

                <div className="leave-page-header">
                    <div>
                        <h2>Leave Management</h2>
                        <p>
                            Apply for leave and track your requests
                        </p>
                    </div>
                </div>

                {/* Leave Application Form */}
                <div className="leave-form-card">
                    <h3>Apply for Leave</h3>
                    <p className="leave-card-description">
                        Complete the form to submit a leave request.
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div className="leave-form-grid">

                            
<label>
    Start Date

    <LocalizationProvider dateAdapter={AdapterDateFns}>
        <DatePicker
            value={
                form.start_date
                    ? parseISO(form.start_date)
                    : null
            }
            onChange={(newValue) =>
                setForm((previous) => ({
                    ...previous,
                    start_date:
                        newValue && isValid(newValue)
                            ? format(newValue, "yyyy-MM-dd")
                            : "",
                    end_date:
                        previous.end_date &&
                        newValue &&
                        isValid(newValue) &&
                        previous.end_date < format(newValue, "yyyy-MM-dd")
                            ? ""
                            : previous.end_date
                }))
            }
            minDate={startOfDay(new Date())}
            format="dd/MM/yyyy"
            views={["year", "month", "day"]}
            openTo="day"
            view={startDateView}
            onViewChange={setStartDateView}
            slotProps={{
                actionBar: {
                    actions: ["today"]
                },
                textField: {
                    fullWidth: true,
                    size: "small",
                    placeholder: "DD/MM/YYYY",
                    required: true
                },
                popper: {
                    placement: "bottom-start",
                    sx: {
                        "& .MuiPaper-root": {
                            width: "320px",
                            minWidth: "320px",
                            maxWidth: "none"
                        },
                        "& .MuiPickersLayout-root": {
                            width: "320px",
                            minWidth: "320px"
                        },
                        "& .MuiDateCalendar-root": {
                            width: "320px"
                        },
                        "& .MuiMonthCalendar-root": {
                            width: "100%"
                        },
                        "& .MuiYearCalendar-root": {
                            width: "100%"
                        }
                    }
                }
            }}
        />
    </LocalizationProvider>
</label>


<label>
    End Date

    <LocalizationProvider dateAdapter={AdapterDateFns}>
        <DatePicker
            value={
                form.end_date
                    ? parseISO(form.end_date)
                    : null
            }
            onChange={(newValue) =>
                setForm((previous) => ({
                    ...previous,
                    end_date:
                        newValue && isValid(newValue)
                            ? format(newValue, "yyyy-MM-dd")
                            : ""
                }))
            }
            minDate={
                form.start_date
                    ? startOfDay(parseISO(form.start_date))
                    : startOfDay(new Date())
            }
            format="dd/MM/yyyy"
            views={["year", "month", "day"]}
            openTo="day"
            view={endDateView}
            onViewChange={setEndDateView}
            slotProps={{
                actionBar: {
                    actions: ["today"]
                },
                textField: {
                    fullWidth: true,
                    size: "small",
                    placeholder: "DD/MM/YYYY",
                    required: true
                },
                popper: {
                    placement: "bottom-start",
                    sx: {
                        "& .MuiPaper-root": {
                            width: "320px",
                            minWidth: "320px",
                            maxWidth: "none"
                        },
                        "& .MuiPickersLayout-root": {
                            width: "320px",
                            minWidth: "320px"
                        },
                        "& .MuiDateCalendar-root": {
                            width: "320px"
                        },
                        "& .MuiMonthCalendar-root": {
                            width: "100%"
                        },
                        "& .MuiYearCalendar-root": {
                            width: "100%"
                        }
                    }
                }
            }}
        />
    </LocalizationProvider>
</label>


                            <label className="leave-reason-field">
                                Reason

                                <textarea
                                    name="reason"
                                    value={form.reason}
                                    onChange={handleChange}
                                    placeholder="Enter your reason for leave..."
                                    rows="4"
                                    required
                                    minLength="5"
                                    maxLength="1000"
                                />
                            </label>

                        </div>

                        <button
                            type="submit"
                            className="leave-submit-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Submitting..."
                                : "Submit Leave Request"}
                        </button>
                    </form>
                </div>

                {/* Leave History */}
                <div className="leave-history-card">
                    <div className="leave-history-heading">
                        <div>
                            <h3>My Leave Requests</h3>
                            <p>
                                View your previous and pending applications
                            </p>
                        </div>

                        <button
                            type="button"
                            className="leave-refresh-button"
                            onClick={fetchLeaves}
                        >
                            Refresh
                        </button>
                    </div>

                    {loading ? (
                        <p className="leave-empty-message">
                            Loading leave requests...
                        </p>
                    ) : (
                        <div className="user-table-wrapper">
                            <table className="user-table">
                                <thead>
                                    <tr>
                                        <th>Leave Type</th>
                                        <th>From</th>
                                        <th>To</th>
                                        <th>Days</th>
                                        <th>Status</th>
                                        <th>Admin Comment</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {records.map(record => (
                                        <tr key={record.leave_id}>
                                            <td>{record.leave_type}</td>
                                            <td>{record.start_date}</td>
                                            <td>{record.end_date}</td>
                                            <td>{record.total_days}</td>
                                            <td>
                                                <span className={`leave-status ${statusClass(record.status)}`}>
                                                    {record.status}
                                                </span>
                                            </td>
                                            <td>
                                                {record.admin_comment || "--"}
                                            </td>
                                            <td>
                                                {record.status === "Pending" ? (
                                                    <button
                                                        className="leave-cancel-button"
                                                        onClick={() =>
                                                            cancelLeave(record.leave_id)
                                                        }
                                                    >
                                                        Cancel
                                                    </button>
                                                ) : (
                                                    "--"
                                                )}
                                            </td>
                                        </tr>
                                    ))}

                                    {records.length === 0 && (
                                        <tr>
                                            <td colSpan="7">
                                                No leave requests found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

            </div>
        </UserPageLayout>
    );
}
