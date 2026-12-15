"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import Header from "@/components/Header";
import MenuBar from "@/components/MenuBar";


// 백엔드에서 받아올 사용자 정보
type User = {
    username : string;
    email : string;
    role : "USER" | "ADMIN";
}


export default function MyPage() {

    // 페이지 이동을 위한 Router
    const router = useRouter();

    // 로그인한 사용자 이름
    const [user, setUser] = useState<User | null>(null);

    // 인증 확인 중인지 확인
    const [loading, setLoading] = useState(true);

    // 오류 메시지
    const [error, setError] = useState("");

    // PW 변경
    // 비밀번호 변경 팝업 열람 여부
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

    // 현재 비밀번호
    const [currentPassword, setCurrentPassword] = useState("");

    // 새 비밀번호
    const [newPassword, setNewPassword] = useState("");
    
    // 새 비밀번호 확인
    const [confirmPassword, setConfirmPassword] = useState("");



    // 로그인 확인
    useEffect(() => {
        const checkLogin = async () => {
            // localStorage에서 accessToken 가져오기
            const accessToken = localStorage.getItem("accessToken");

            // 토큰이 없는 경우
            if (!accessToken) {
                router.replace("/login");
                return;
            }

            try {
                // 백엔드에 현재 사용자 정보 요청
                const response = await fetch("http://localhost:3001/auth/me", {
                    method : "GET",
                    headers : {
                        Authorization : `Bearer ${accessToken}`,
                    },
                });

                // JWT 인증 실패
                if (!response.ok) {
                    localStorage.removeItem("accessToken");
                    router.replace("/login");
                    return;
                }

                // 사용자 정보 확인
                const data : User = await response.json();

                console.log(data);

                // 사용자 정보 저장
                setUser(data);

                // 인증 확인 완료
                setLoading(false);

            } catch (error) {
                // 서버와 연결할 수 없는 경우
                console.error(error);
                router.replace("/login");
            }
        };

        checkLogin();
    }, [router]);


    // 비밀번호 변경
    const handleChangePassword = async () => {

        // 입력값 확인
        if (!currentPassword || !newPassword || !confirmPassword){
            alert("모든 비밀번호를 입력해주세요.");
            return;
        }

        // 새 비밀번호 일치 여부 확인
        if (newPassword !== confirmPassword) {
            alert("새 비밀번호가 일치하지 않습니다.");
            return;
        }

        // 백엔드 API 호출
        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            router.replace("/login");
            return;
        }

        try {
            const response = await fetch("http://localhost:3001/auth/change-password",{
                method : "PATCH",
                headers : {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                
                body : JSON.stringify({
                    currentPassword,
                    newPassword,
                }),
            });

            const data = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("accessToken");
                router.replace("/login");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    typeof data.message === "string" ? data.message : "비밀번호 변경에 실패했습니다."
                );
            }

            alert("비밀번호가 변경되었습니다.");

            // 입력값 초기화
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            // 팝업 닫기
            setIsPasswordModalOpen(false);

        } catch (error) {
            console.error(error);

            alert (
                error instanceof Error ? error.message : "비밀번호 변경 중 오류가 발생 했습니다."
            );
        }
    };


    // 인증 확인
    if (loading) {
        return (
            <main className = "min-h-screen flex items-center justify-center bg-gray-100">
                <h1 className = "mb-6 text-center text-2xl font-bold">
                    로그인 확인 중...
                </h1>
            </main>
        );
    }

    // 사용자 정보가 없는 경우
    if (!user) {
        return (
            <main className = "min-h-screen flex items-center justify-center bg-gray-100">
                <p className = "text-red-500">
                    {error || "사용자 정보를 확인할 수 없습니다."}
                </p>
            </main>
        );
    }

    // 인증된 사용자만 표시
    return (
        <main className = "min-h-screen bg-gray-100">

            {/* 헤더 */}
            <Header username = {user.username} />
            
            {/* 메뉴바 */}
            <MenuBar />

            {/* 마이페이지 내용 */}
            <section className = "px-8 py-10">
                <div className = "mx-auto max-w-6xl">

                    {/* 페이지 제목 */}
                    <div className = "mb-6">
                        <h2 className = "text-3xl font-bold text-gray-800">
                            Mypage
                        </h2>

                        <p className = "mt-2 text-gray-500">
                            내 계정 정보를 확인하고 관리할 수 있습니다.
                        </p>
                    </div>

                    {/* 사용자 프로필 */}
                    <div className = "mb-6 rounded-xl bg-white p-8 shadow-md">
                        <div className = "mb-6 flex items-center gap-5">
                            {/* 프로필 아이콘 */}
                            <div className = "flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-4xl">
                                👤
                            </div>

                            {/* 사용자 이름 */}
                            <div>
                                <h3 className = "text-2xl font-bold text-gray-800">
                                    {user.username ?? "방문자"}
                                </h3>

                                <p className = "mt-1 text-sm text-gray-500">
                                    {user.role === "ADMIN" ? "관리자" : "일반 회원"}
                                </p>
                            </div>
                        </div>

                        <div className = "border-t border-gray-200 pt-6">
                            <h3 className = "mb-5 text-lg font-bold text-gray-800">
                                회원 정보
                            </h3>

                            <div className = "grid gap-5 md:grid-cols-2">
                                {/* 이메일 */}
                                <div>
                                    <p className = "mb-2 text-sm text-gray-500">
                                        이메일
                                    </p>

                                    <p className = "font-semibold text-gray-800">
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                        {/* 계정 관리 */}
                    <div className = "rounded-xl bg-white p-8 shadow-md">

                        <h3 className = "mb-5 text-lg font-bold text-gray-800">
                            계정 관리
                        </h3>

                        <div className = "divide-y divide-gray-200">

                            <div className = "flex items-center justify-between py-5">
                                {/* 회원정보 수정 */}
                                <div>
                                    <p className = "font-semibold text-gray-800">
                                        회원정보 수정
                                    </p>

                                    <p className = "mt-1 text-sm text-gray-500">
                                        내 계정 정보를 변경합니다.
                                    </p>
                                </div>

                                <button
                                    type = "button"
                                    disabled
                                    className = "rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-400"
                                >
                                    준비중
                                </button>
                            </div>

                            {/* 비밀번호 변경 */}
                            <button
                                type = "button"
                                onClick={() => setIsPasswordModalOpen(true)}
                                className = "group flex w-full items-center justify-between rounded-lg px-3 py-5 text-left transition-colors hover:bg-gray-100"
                            >
                                <div>
                                    <p className = "font-semibold text-gray-800">
                                        비밀번호 변경
                                    </p>

                                    <p className = "mt-1 text-sm text-gray-500">
                                        계정 비밀번호를 변경합니다.
                                    </p>
                                </div>

                                <span className = "text-xl text-gray-400 transition-colors group-hover:text-gray-700">
                                    ▶
                                </span>
                            </button>

                            {/* 회원 탈퇴 */}
                            <div className = "flex items-center justify-between py-5">
                                <div>
                                    <p className = "font-semibold text-red-600">
                                        회원 탈퇴
                                    </p>

                                    <p className = "mt-1 text-sm text-gray-500">
                                        계정을 삭제합니다.
                                    </p>
                                </div>

                                <button
                                    type = "button"
                                    disabled
                                    className = "rounded-lg bg-gray-100 px-4 py-2 text-sm text-gray-400"
                                >
                                    준비중
                                </button>
                            </div>

                        </div>

                    </div>

                </div>
            </section>


            {/* 비밀번호 변경 팝업 */}
            {isPasswordModalOpen && (
                <div className = "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className = "w-full max-w-md rounded-xl bg-white p-8 shadow-xl">

                        {/* 팝업 제목 */}
                        <div className = "mb-6 flex items-center justify-between">
                            <h3 className = "text-xl font-bold text-gray-800">
                                비밀번호 변경
                            </h3>

                            {/* 닫기 버튼 */}
                            <button
                                type = "button"
                                onClick={() => setIsPasswordModalOpen(false)}
                                className = "text-2xl text-gray-400 hover:text-gray-700"
                            >
                                ❌
                            </button>
                        </div>

                        {/* 안내 문구 */}
                        <p className = "mb-6 text-sm text-gray-500">
                            비밀번호를 변경해주세요.
                        </p>

                        {/* 비밀번호 입력 */}
                        <div className = "space-y-5">

                            {/* 현재 비밀번호 */}
                            <div>
                                <label className = "mb-2 block text-sm font-semibold text-gray-700">
                                    현재 비밀번호
                                </label>

                                <input
                                    type = "password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="현재 비밀번호를 입력하세요."
                                    autoComplete="current-password"
                                    className = "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* 새 비밀번호 */}
                            <div>
                                <label className = "mb-2 block text-sm font-semibold text-gray-700">
                                    새 비밀번호
                                </label>

                                <input
                                    type = "password"
                                    value = {newPassword}
                                    onChange = {(e) => setNewPassword(e.target.value)}
                                    placeholder="새 비밀번호를 입력하세요."
                                    autoComplete="new-password"
                                    className = "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* 새 비밀번호 확인 */}
                            <div>
                                <label className = "mb-2 block text-sm font-semibold text-gray-700">
                                    새 비밀번호 확인
                                </label>

                                <input
                                    type = "password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="새 비밀번호를 입력하세요."
                                    autoComplete="new-password"
                                    className = "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                                />
                            </div>

                        </div>

                        {/* 버튼 영역 */}
                        <div className = "mt-8 flex justify-end gap-3">
                            <button
                                type = "button"
                                onClick={() => {
                                    setIsPasswordModalOpen(false);
                                    setCurrentPassword("");
                                    setNewPassword("");
                                    setConfirmPassword("");
                                }}
                                className = "rounded-lg bg-gray-100 px-5 py-3 font-semibold text-gray-600 hover:bg-gray-200"
                            >
                                취소
                            </button>

                            <button
                                type = "button"
                                onClick={handleChangePassword}
                                className = "rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 transition-colors"
                            >
                                변경하기
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </main>
    )
}