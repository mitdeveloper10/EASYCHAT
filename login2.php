<?php
$conn = new mysqli('localhost','root','','project');
if($conn->connect_error){
  echo "$conn->connect_error";
  die("Connection Failed : ". $conn->connect_error);
} else {
$eml=$_POST['emai'];
		$pass=$_POST['pass'];
		$query= "select * from signup where email= '$eml' and password='$pass' ";
		$result= mysqli_query($conn,$query);
		$count= mysqli_num_rows($result);
		if($count>0){
			echo "success";
		}else{
			echo "fail";
		}
  }
?>
