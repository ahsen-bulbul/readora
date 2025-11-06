import React, { useState } from "react";
import { uploadProfile } from "../services/api";

export default function Profile({ user, token }) {
    const [file, setFile] = useState(null);
    const [profileImage, setProfileImage] = useState(user.profile_image);

    const handleUpload = async () => {
        if (!file) return;
        const res = await uploadProfile(file, token);
        setProfileImage(res.profile_image);
    };

    return (
        <div>
            <h2>Profile</h2>
            {profileImage && <img src={`http://127.0.0.1:8000/${profileImage}`} width="150" />}
            <input type="file" onChange={e => setFile(e.target.files[0])} />
            <button onClick={handleUpload}>Upload</button>
        </div>
    );
}
