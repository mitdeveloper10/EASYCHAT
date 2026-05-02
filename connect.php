<?php
	// $firstName = $_POST['firstName'];
	// $lastName = $_POST['lastName'];
	$user = $_POST['user'];
	$email = $_POST['email'];
	$password = $_POST['password'];
	// $number = $_POST['number'];

	// Database connection
	$conn = new mysqli('localhost','root','','project');
	if($conn->connect_error){
		echo "$conn->connect_error";
		die("Connection Failed : ". $conn->connect_error);
	} else {
		$stmt = $conn->prepare("insert into signup(user, email, password ) values(?, ?, ?)");
		$stmt->bind_param("sss",  $user, $email, $password );
		$execval = $stmt->execute();
		//echo $execval;
		echo "Registration successfully...";
		$stmt->close();
		$conn->close();

	}

?>