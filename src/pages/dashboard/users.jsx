  // Format date to '10 Sep 2025, 22.40'
  function formatDate(dateString) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date)) return dateString;
    const day = date.getDate();
    const month = date.toLocaleString("id-ID", { month: "short" });
    const year = date.getFullYear();
    const hour = date.getHours().toString().padStart(2, "0");
    const minute = date.getMinutes().toString().padStart(2, "0");
    return `${day} ${month} ${year}, ${hour}.${minute}`;
  }
import { useState, useEffect } from "react";
import {
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
  Input,
  Dialog,
  DialogHeader,
  DialogBody,
  DialogFooter,
  Select,
  Option,
} from "@material-tailwind/react";

const initialForm = {
  username: "",
  email: "",
  status: "active",
  connection_status: "connected",
  captcha_status: "clear",
  cookies: "",
  description: "",
  default_prompt_ai: "",
  default_answer: "",
};

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [cookieFile, setCookieFile] = useState(null);
  const [openCrudDialog, setOpenCrudDialog] = useState(false);
  const [crudMode, setCrudMode] = useState("add");
  const [form, setForm] = useState(initialForm);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const res = await fetch("http://localhost:8000/api/users-bot");
        if (!res.ok) throw new Error("Failed to fetch users");
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/users-bot");
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (user) => {
    setSelectedUser(user);
    setOpenDialog(true);
    setCookieFile(null);
  };

  const handleUpload = async () => {
    // Implement upload cookies logic here (PUT with cookies field)
    setOpenDialog(false);
  };

  const handleOpenCrud = (mode, user = null) => {
    setCrudMode(mode);
    setOpenCrudDialog(true);
    if (mode === "edit" && user) {
      setForm({
        username: user.username || "",
        email: user.email || "",
        status: user.status || "active",
        connection_status: user.connection_status || "connected",
        captcha_status: user.captcha_status || "clear",
        cookies: user.cookies ? JSON.stringify(user.cookies) : "",
        description: user.description || "",
        default_prompt_ai: user.default_prompt_ai || "",
        default_answer: user.default_answer || "",
      });
      setSelectedUser(user);
    } else {
      setForm(initialForm);
      setSelectedUser(null);
    }
  };

  const handleCrudSubmit = async () => {
    setSubmitLoading(true);
    try {
      const payload = {
        ...form,
        cookies: form.cookies ? JSON.parse(form.cookies) : {},
      };
      if (crudMode === "add") {
        const res = await fetch("http://localhost:8000/api/users-bot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to create user");
      } else if (crudMode === "edit" && selectedUser) {
        const res = await fetch(`http://localhost:8000/api/users-bot/${selectedUser.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update user");
      }
      await fetchUsers();
      setOpenCrudDialog(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm("Delete this user?") || !user?.id) return;
    try {
      const res = await fetch(`http://localhost:8000/api/users-bot/${user.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete user");
      await fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="mt-12 mb-8 flex flex-col gap-12">
      <div className="flex justify-end mb-4">
        <Button
          onClick={() => handleOpenCrud("add")}
          style={{ backgroundColor: "#FDCE2D", color: "#1F2A44" }}
          className="font-semibold"
        >
          Add User
        </Button>
      </div>
      <Card>
        <CardHeader
          variant="gradient"
          color="yellow"
          className="mb-8 p-6"
          style={{ background: "#FDCE2D" }}
        >
          <Typography variant="h6" style={{ color: "#1F2A44" }} className="font-bold">
            Users
          </Typography>
        </CardHeader>
        <CardBody className="overflow-x-auto px-0 pt-0 pb-2">
          {loading ? (
            <Typography className="p-6 text-center text-blue-gray-600">Loading...</Typography>
          ) : error ? (
            <Typography className="p-6 text-center text-red-600">Error: {error}</Typography>
          ) : (
            <table className="w-full min-w-[1200px] table-auto">
              <thead>
                <tr>
                  {[
                    "Username",
                    "Email",
                    "Status",
                    "Connection Status",
                    "Captcha Status",
                    "Description",
                    "Default Prompt AI",
                    "Default Answer",
                    "Action",
                    "Last Updated",
                  ].map((el) => (
                    <th
                      key={el}
                      className="border-b border-blue-gray-50 py-3 px-5 text-left"
                    >
                      <Typography
                        variant="small"
                        className="text-[11px] font-bold uppercase text-blue-gray-400"
                      >
                        {el}
                      </Typography>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => {
                  const className = `py-3 px-5 ${
                    idx === users.length - 1 ? "" : "border-b border-blue-gray-50"
                  }`;
                  return (
                    <tr
                      key={user.id}
                      className="cursor-default transition-colors duration-200 hover:bg-[#FFF8DD]"
                    >
                      <td className={className}>{user.username}</td>
                      <td className={className}>{user.email}</td>
                      <td className={className}>{user.status}</td>
                      <td className={className}>{user.connection_status}</td>
                      <td className={className}>{user.captcha_status}</td>
                      <td className={className}>{user.description}</td>
                      <td className={className}>{user.default_prompt_ai}</td>
                      <td className={className}>{user.default_answer}</td>
                      <td className={className}>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleOpenDialog(user)}
                            style={{ backgroundColor: "#FF7A00", color: "#FFFFFF" }}
                          >
                            Upload Cookies
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleOpenCrud("edit", user)}
                            style={{ backgroundColor: "#1F2A44", color: "#FFFFFF" }}
                          >
                            Edit
                          </Button>
                          <Button size="sm" color="red" onClick={() => handleDelete(user)}>
                            Delete
                          </Button>
                        </div>
                      </td>
                      <td className={className}>{formatDate(user.updated_at || user.last_updated)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardBody>
      </Card>
      {/* Upload Cookies Dialog */}
      <Dialog open={openDialog} handler={setOpenDialog} size="sm">
        <DialogHeader>Upload Cookies for {selectedUser?.username}</DialogHeader>
        <DialogBody divider>
          <Input
            type="file"
            label="Cookies File"
            onChange={e => setCookieFile(e.target.files[0])}
            crossOrigin=""
          />
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="blue-gray"
            onClick={() => setOpenDialog(false)}
            className="mr-2"
          >
            Cancel
          </Button>
          <Button
            style={{ backgroundColor: "#FDCE2D", color: "#1F2A44" }}
            onClick={handleUpload}
            disabled={!cookieFile}
          >
            Upload
          </Button>
        </DialogFooter>
      </Dialog>
      {/* CRUD Dialog */}
      <Dialog open={openCrudDialog} handler={setOpenCrudDialog} size="sm">
        <DialogHeader>{crudMode === "add" ? "Add User" : "Edit User"}</DialogHeader>
        <DialogBody divider>
          <div className="flex flex-col gap-4">
            <Input
              label="Username"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              crossOrigin=""
            />
            <Input
              label="Email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              crossOrigin=""
            />
            <Input
              label="Description"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              crossOrigin=""
            />
            <Input
              label="Default Prompt AI"
              value={form.default_prompt_ai}
              onChange={e => setForm(f => ({ ...f, default_prompt_ai: e.target.value }))}
              crossOrigin=""
            />
            <Input
              label="Default Answer"
              value={form.default_answer}
              onChange={e => setForm(f => ({ ...f, default_answer: e.target.value }))}
              crossOrigin=""
            />
            <Input
              label="Cookies (JSON)"
              value={form.cookies}
              onChange={e => setForm(f => ({ ...f, cookies: e.target.value }))}
              crossOrigin=""
            />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="text"
            color="blue-gray"
            onClick={() => setOpenCrudDialog(false)}
            className="mr-2"
          >
            Cancel
          </Button>
          <Button
            style={{ backgroundColor: "#FDCE2D", color: "#1F2A44" }}
            onClick={handleCrudSubmit}
            disabled={!form.username || !form.email || submitLoading}
          >
            {crudMode === "add" ? "Add" : "Save"}
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
